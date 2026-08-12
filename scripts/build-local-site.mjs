#!/usr/bin/env node

import { cp, mkdir, readFile, rm } from 'node:fs/promises';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { assembleSite } from './assemble-site.mjs';
import { validateCatalog } from './catalog-validation.mjs';

const PROJECT_ROOT = fileURLToPath(new URL('../', import.meta.url));
const WORKSPACE_ROOT = path.dirname(PROJECT_ROOT);
const artifactsRoot = path.join(PROJECT_ROOT, '.game-artifacts');
const catalog = validateCatalog(
  JSON.parse(await readFile(path.join(PROJECT_ROOT, 'src/data/games.json'), 'utf8')),
);

function run(command, args, cwd) {
  const result = spawnSync(command, args, { cwd, stdio: 'inherit' });
  if (result.status !== 0) {
    throw new Error(`${command} ${args.join(' ')} failed in ${cwd}.`);
  }
}

run('pnpm', ['build', '--base=/agora/'], PROJECT_ROOT);
await rm(artifactsRoot, { recursive: true, force: true });

for (const game of catalog.games) {
  const localRepository = path.join(WORKSPACE_ROOT, game.id);
  run('pnpm', ['verify'], localRepository);
  run('pnpm', ['build', `--base=/agora/games/${game.id}/`], localRepository);

  const destination = path.join(artifactsRoot, 'games', game.id);
  await mkdir(destination, { recursive: true });
  await cp(path.join(localRepository, 'dist'), destination, { recursive: true });
}

await assembleSite({
  catalog,
  shellDirectory: path.join(PROJECT_ROOT, 'dist'),
  gamesDirectory: artifactsRoot,
  outputDirectory: path.join(PROJECT_ROOT, 'site'),
});

process.stdout.write('Local Agora site assembled. Run pnpm preview:site to inspect it.\n');
