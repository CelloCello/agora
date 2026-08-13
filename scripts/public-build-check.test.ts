import { mkdir, mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { checkPublicBuild } from './public-build-check.mjs';

describe('public build check', () => {
  it('accepts a build containing only public game metadata', async () => {
    const directory = await mkdtemp(path.join(tmpdir(), 'agora-public-build-'));
    await writeFile(path.join(directory, 'index.html'), '<h1>Sample Game</h1>');

    await expect(checkPublicBuild(directory)).resolves.toBe(path.resolve(directory));
  });

  it('rejects deployment identifiers and local paths', async () => {
    const directory = await mkdtemp(path.join(tmpdir(), 'agora-private-build-'));
    await mkdir(path.join(directory, 'assets'));
    await writeFile(
      path.join(directory, 'assets/index.js'),
      'const source="example/private-game";',
    );

    await expect(
      checkPublicBuild(
        directory,
        JSON.stringify({ game: { repository: 'example/private-game', ref: 'main' } }),
      ),
    ).rejects.toThrow('private deployment identifier');

    await writeFile(path.join(directory, 'assets/index.js'), 'const path="/Users/person/project";');
    await expect(checkPublicBuild(directory)).rejects.toThrow('macOS home directory');

    await writeFile(path.join(directory, 'assets/index.js'), 'const config={repository:"value"};');
    await expect(checkPublicBuild(directory)).rejects.toThrow('deployment repository metadata');
  });
});
