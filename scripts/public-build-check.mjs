#!/usr/bin/env node

import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const TEXT_EXTENSIONS = new Set(['.css', '.html', '.js', '.json', '.map', '.mjs', '.svg', '.txt']);
const BASELINE_FORBIDDEN = [
  { label: 'a macOS home directory', pattern: /\/Users\/[^/\s"']+/ },
  { label: 'a Windows home directory', pattern: /[A-Za-z]:\\Users\\[^\\\s"']+/ },
  { label: 'a GitHub personal access token', pattern: /(?:github_pat_|ghp_)[A-Za-z0-9_]+/ },
  { label: 'an Actions secret name', pattern: /GAME_(?:REPOS_TOKEN|SOURCES_JSON)/ },
  { label: 'deployment repository metadata', pattern: /\brepository\s*:/ },
];

async function collectTextFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const entryPath = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...(await collectTextFiles(entryPath)));
    else if (entry.isFile() && TEXT_EXTENSIONS.has(path.extname(entry.name))) files.push(entryPath);
  }

  return files;
}

function deploymentIdentifiers(rawSources) {
  if (!rawSources) return [];

  let sources;
  try {
    sources = JSON.parse(rawSources);
  } catch {
    throw new Error('The game sources secret is not valid JSON.');
  }

  if (typeof sources !== 'object' || sources === null || Array.isArray(sources)) {
    throw new Error('The game sources secret must be an object.');
  }

  const identifiers = new Set();
  for (const source of Object.values(sources)) {
    if (typeof source !== 'object' || source === null || Array.isArray(source)) continue;
    const repository = source.repository;
    if (typeof repository !== 'string' || !repository.includes('/')) continue;
    identifiers.add(repository);
    identifiers.add(repository.split('/')[0]);
  }
  return [...identifiers].filter(Boolean);
}

export async function checkPublicBuild(directory, rawSources) {
  const root = path.resolve(directory);
  const details = await stat(root).catch(() => undefined);
  if (!details?.isDirectory()) throw new Error(`Public build directory is missing: ${root}`);

  const forbidden = [
    ...BASELINE_FORBIDDEN,
    ...deploymentIdentifiers(rawSources).map((value) => ({
      label: 'a private deployment identifier',
      pattern: value,
    })),
  ];

  for (const file of await collectTextFiles(root)) {
    const contents = await readFile(file, 'utf8');
    for (const rule of forbidden) {
      const found =
        typeof rule.pattern === 'string'
          ? contents.includes(rule.pattern)
          : rule.pattern.test(contents);
      if (found) {
        throw new Error(
          `Public build contains ${rule.label} in ${path.relative(root, file) || path.basename(file)}.`,
        );
      }
    }
  }

  return root;
}

function readOption(name, fallback) {
  const index = process.argv.indexOf(name);
  return index === -1 ? fallback : process.argv[index + 1];
}

const invokedFile = process.argv[1] ? pathToFileURL(path.resolve(process.argv[1])).href : '';

if (invokedFile === import.meta.url) {
  const directory = readOption('--directory', path.resolve(process.cwd(), 'dist'));
  await checkPublicBuild(directory, process.env.GAME_SOURCES_JSON);
  process.stdout.write(`Public build contains no restricted deployment metadata.\n`);
}
