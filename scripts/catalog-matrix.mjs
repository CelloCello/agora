#!/usr/bin/env node

import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { buildMatrix, validateCatalog } from './catalog-validation.mjs';

const catalogPath = fileURLToPath(new URL('../src/data/games.json', import.meta.url));
const catalog = validateCatalog(JSON.parse(await readFile(catalogPath, 'utf8')));

if (process.argv.includes('--check')) {
  process.stdout.write(`Catalog valid: ${catalog.games.length} game(s).\n`);
} else {
  process.stdout.write(`matrix=${JSON.stringify(buildMatrix(catalog))}\n`);
}
