import { describe, expect, it } from 'vitest';
import type { GameCatalog } from '../src/data/catalog';
import { readGameSources, validateGameSources } from './game-sources.mjs';

const catalog: GameCatalog = {
  games: [
    {
      id: 'sample-game',
      title: 'Sample Game',
      tagline: 'Keep moving.',
      description: 'A small game.',
      cover: 'covers/sample-game.webp',
      genres: ['Arcade'],
      controls: 'Keyboard',
      featured: true,
    },
  ],
};

describe('game sources', () => {
  it('validates a source for every public catalog id', () => {
    expect(
      validateGameSources(
        { 'sample-game': { repository: 'example/sample-game', ref: 'main' } },
        catalog,
      ),
    ).toEqual({ 'sample-game': { repository: 'example/sample-game', ref: 'main' } });
  });

  it('rejects missing, extra, and unsafe sources', () => {
    expect(() => validateGameSources({}, catalog)).toThrow('missing public id');
    expect(() =>
      validateGameSources(
        {
          'sample-game': { repository: 'example/sample-game', ref: 'main' },
          hidden: { repository: 'example/hidden', ref: 'main' },
        },
        catalog,
      ),
    ).toThrow('unknown public id');
    expect(() =>
      validateGameSources(
        { 'sample-game': { repository: 'not-a-repository', ref: 'main' } },
        catalog,
      ),
    ).toThrow('owner/repo');
    expect(() =>
      validateGameSources(
        { 'sample-game': { repository: 'example/sample-game', ref: '../main' } },
        catalog,
      ),
    ).toThrow('safe Git reference');
  });

  it('rejects missing or invalid secret JSON without echoing its contents', () => {
    expect(() => readGameSources(undefined, catalog)).toThrow('not configured');
    expect(() => readGameSources('{private-value', catalog)).toThrow('not valid JSON');
  });
});
