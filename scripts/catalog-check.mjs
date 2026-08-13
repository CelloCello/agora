#!/usr/bin/env node

import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { validateCatalog } from './catalog-validation.mjs';

const catalogPath = fileURLToPath(new URL('../src/data/games.json', import.meta.url));
const catalog = validateCatalog(JSON.parse(await readFile(catalogPath, 'utf8')));

process.stdout.write(`Catalog valid: ${catalog.games.length} game(s).\n`);
