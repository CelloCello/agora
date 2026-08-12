#!/usr/bin/env node

import { cp, mkdir, readFile, rename, rm, stat } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { validateCatalog } from './catalog-validation.mjs';

const PROJECT_ROOT = path.resolve(process.cwd());

async function requireFile(filePath, label) {
  try {
    const details = await stat(filePath);
    if (!details.isFile()) throw new Error();
  } catch {
    throw new Error(`${label} is missing: ${filePath}`);
  }
}

function assertSafeOutput(outputPath) {
  const relative = path.relative(PROJECT_ROOT, outputPath);
  if (relative === '' || relative.startsWith('..') || path.isAbsolute(relative)) {
    throw new Error('The assembled site must be written inside the Agora project.');
  }
}

export async function assembleSite({ catalog, shellDirectory, gamesDirectory, outputDirectory }) {
  const shell = path.resolve(shellDirectory);
  const gamesRoot = path.resolve(gamesDirectory);
  const output = path.resolve(outputDirectory);
  const temporary = `${output}.assembling`;

  assertSafeOutput(output);
  await requireFile(path.join(shell, 'index.html'), 'Agora shell entry');

  for (const game of catalog.games) {
    await requireFile(
      path.join(gamesRoot, 'games', game.id, 'index.html'),
      `${game.title} build entry`,
    );
  }

  await rm(temporary, { recursive: true, force: true });
  await mkdir(temporary, { recursive: true });
  await cp(shell, temporary, { recursive: true });

  for (const game of catalog.games) {
    const source = path.join(gamesRoot, 'games', game.id);
    const destination = path.join(temporary, 'games', game.id);
    await mkdir(path.dirname(destination), { recursive: true });
    await cp(source, destination, { recursive: true });
  }

  await rm(output, { recursive: true, force: true });
  await rename(temporary, output);
  return output;
}

function readOption(name, fallback) {
  const index = process.argv.indexOf(name);
  return index === -1 ? fallback : process.argv[index + 1];
}

const invokedFile = process.argv[1] ? pathToFileURL(path.resolve(process.argv[1])).href : '';

if (invokedFile === import.meta.url) {
  const catalogPath = path.resolve(
    readOption('--catalog', path.join(PROJECT_ROOT, 'src/data/games.json')),
  );
  const catalog = validateCatalog(JSON.parse(await readFile(catalogPath, 'utf8')));
  const output = await assembleSite({
    catalog,
    shellDirectory: readOption('--shell', path.join(PROJECT_ROOT, 'dist')),
    gamesDirectory: readOption('--games', path.join(PROJECT_ROOT, '.game-artifacts')),
    outputDirectory: readOption('--output', path.join(PROJECT_ROOT, 'site')),
  });
  process.stdout.write(`Assembled ${catalog.games.length} game(s) at ${output}.\n`);
}
