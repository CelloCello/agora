import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import type { GameCatalog } from '../src/data/catalog';
import { assembleSite } from './assemble-site.mjs';

const catalog: GameCatalog = {
  games: [
    {
      id: 'downstairs',
      title: 'Downstairs',
      tagline: 'Keep moving.',
      description: 'A small game.',
      repository: 'CelloCello/downstairs',
      ref: 'main',
      cover: 'covers/downstairs.webp',
      genres: ['Arcade'],
      controls: 'Keyboard and touch',
      featured: true,
    },
  ],
};

describe('site assembly', () => {
  const outputs = [
    path.join(process.cwd(), 'site-test-output'),
    path.join(process.cwd(), 'site-test-missing'),
  ];

  afterEach(async () => {
    await Promise.all(outputs.map((output) => rm(output, { recursive: true, force: true })));
  });

  it('combines the shell and game builds', async () => {
    const root = await mkdtemp(path.join(tmpdir(), 'agora-assembly-'));
    const shell = path.join(root, 'shell');
    const games = path.join(root, 'artifacts');
    const output = outputs[0];
    await mkdir(path.join(games, 'games/downstairs'), { recursive: true });
    await mkdir(shell, { recursive: true });
    await writeFile(path.join(shell, 'index.html'), 'agora');
    await writeFile(path.join(games, 'games/downstairs/index.html'), 'downstairs');

    await assembleSite({
      catalog,
      shellDirectory: shell,
      gamesDirectory: games,
      outputDirectory: output!,
    });

    expect(await readFile(path.join(output!, 'index.html'), 'utf8')).toBe('agora');
    expect(await readFile(path.join(output!, 'games/downstairs/index.html'), 'utf8')).toBe(
      'downstairs',
    );
  });

  it('fails before replacing the site when a game entry is missing', async () => {
    const root = await mkdtemp(path.join(tmpdir(), 'agora-assembly-missing-'));
    const shell = path.join(root, 'shell');
    await mkdir(shell, { recursive: true });
    await writeFile(path.join(shell, 'index.html'), 'agora');

    await expect(
      assembleSite({
        catalog,
        shellDirectory: shell,
        gamesDirectory: path.join(root, 'artifacts'),
        outputDirectory: outputs[1]!,
      }),
    ).rejects.toThrow('Downstairs build entry is missing');
  });
});
