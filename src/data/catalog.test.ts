import { describe, expect, it } from 'vitest';
import { parseCatalog, siteUrl } from './catalog';

const game = {
  id: 'downstairs',
  title: 'Downstairs',
  tagline: 'Keep moving.',
  description: 'A small game.',
  cover: 'covers/downstairs.webp',
  genres: ['Arcade'],
  controls: 'Keyboard and touch',
  featured: true,
};

describe('catalog', () => {
  it('parses a valid catalog', () => {
    expect(parseCatalog({ games: [game] }).games[0]?.id).toBe('downstairs');
  });

  it('rejects duplicate and unsafe ids', () => {
    expect(() => parseCatalog({ games: [game, game] })).toThrow('Duplicate game id');
    expect(() => parseCatalog({ games: [{ ...game, id: '../escape' }] })).toThrow(
      'safe lowercase slug',
    );
  });

  it('rejects unsafe cover paths and missing fields', () => {
    expect(() => parseCatalog({ games: [{ ...game, cover: 'covers/../secret.webp' }] })).toThrow(
      'safe image path',
    );
    expect(() => parseCatalog({ games: [{ ...game, description: '' }] })).toThrow(
      'description must be a non-empty string',
    );
  });

  it('rejects deployment fields from the public catalog', () => {
    expect(() =>
      parseCatalog({ games: [{ ...game, repository: 'example/private-game' }] }),
    ).toThrow('not public catalog metadata');
  });

  it('requires one featured game when games exist', () => {
    expect(() => parseCatalog({ games: [{ ...game, featured: false }] })).toThrow(
      'exactly one featured game',
    );
  });

  it('builds paths beneath the configured Pages base', () => {
    expect(siteUrl('/agora/', 'games/downstairs/')).toBe('/agora/games/downstairs/');
    expect(siteUrl('/agora', '/covers/downstairs.webp')).toBe('/agora/covers/downstairs.webp');
  });
});
