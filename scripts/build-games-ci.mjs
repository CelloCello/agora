#!/usr/bin/env node

import { cp, mkdir, readFile, rm } from 'node:fs/promises';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { validateCatalog } from './catalog-validation.mjs';
import { readGameSources } from './game-sources.mjs';

const PROJECT_ROOT = fileURLToPath(new URL('../', import.meta.url));
const CHECKOUTS_ROOT = path.join(PROJECT_ROOT, '.game-checkouts');
const ARTIFACTS_ROOT = path.join(PROJECT_ROOT, '.game-artifacts');
const catalog = validateCatalog(
  JSON.parse(await readFile(path.join(PROJECT_ROOT, 'src/data/games.json'), 'utf8')),
);
const sources = readGameSources(process.env.GAME_SOURCES_JSON, catalog);
const repositoryToken = process.env.GAME_REPOS_TOKEN;

if (!repositoryToken) {
  throw new Error('The game repository token is not configured.');
}

const gitAuthorization = `AUTHORIZATION: basic ${Buffer.from(
  `x-access-token:${repositoryToken}`,
).toString('base64')}`;
const gitEnvironment = {
  GIT_CONFIG_COUNT: '1',
  GIT_CONFIG_KEY_0: 'http.https://github.com/.extraheader',
  GIT_CONFIG_VALUE_0: gitAuthorization,
};

delete process.env.GAME_REPOS_TOKEN;
delete process.env.GAME_SOURCES_JSON;

function mask(value) {
  if (process.env.GITHUB_ACTIONS === 'true') process.stdout.write(`::add-mask::${value}\n`);
}

function run(label, command, args, cwd, extraEnvironment = {}) {
  const result = spawnSync(command, args, {
    cwd,
    encoding: 'utf8',
    env: { ...process.env, ...extraEnvironment },
    maxBuffer: 50 * 1024 * 1024,
  });

  if (result.status !== 0) {
    throw new Error(`${label} failed. Reproduce the command in the private game repository.`);
  }
}

await rm(CHECKOUTS_ROOT, { recursive: true, force: true });
await rm(ARTIFACTS_ROOT, { recursive: true, force: true });
await mkdir(CHECKOUTS_ROOT, { recursive: true });

for (const [index, game] of catalog.games.entries()) {
  const source = sources[game.id];
  if (!source) throw new Error(`No deployment source was resolved for ${game.id}.`);

  mask(source.repository);
  mask(source.repository.split('/')[0] ?? '');
  mask(gitAuthorization);
  process.stdout.write(`Building registered game ${index + 1} of ${catalog.games.length}.\n`);

  const checkout = path.join(CHECKOUTS_ROOT, game.id);
  run(
    'Game checkout',
    'git',
    [
      'clone',
      '--filter=blob:none',
      '--no-checkout',
      '--quiet',
      `https://github.com/${source.repository}.git`,
      checkout,
    ],
    PROJECT_ROOT,
    gitEnvironment,
  );
  run(
    'Game ref fetch',
    'git',
    ['-C', checkout, 'fetch', '--depth=1', '--quiet', 'origin', source.ref],
    PROJECT_ROOT,
    gitEnvironment,
  );
  run(
    'Game ref checkout',
    'git',
    ['-C', checkout, 'checkout', '--detach', '--quiet', 'FETCH_HEAD'],
    PROJECT_ROOT,
    gitEnvironment,
  );
  run('Dependency installation', 'pnpm', ['install', '--frozen-lockfile'], checkout);
  run('Game verification', 'pnpm', ['verify'], checkout);
  run('Nested game build', 'pnpm', ['build', `--base=/agora/games/${game.id}/`], checkout);

  const destination = path.join(ARTIFACTS_ROOT, 'games', game.id);
  await mkdir(destination, { recursive: true });
  await cp(path.join(checkout, 'dist'), destination, { recursive: true });
}

process.stdout.write(`Prepared ${catalog.games.length} game build(s).\n`);
