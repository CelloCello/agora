import { describe, expect, it } from 'vitest';
import { validateCatalog } from './catalog-validation.mjs';

const game = {
  id: 'sample-game',
  title: 'Sample Game',
  tagline: 'Keep moving.',
  description: 'A small game.',
  cover: 'covers/sample-game.webp',
  genres: ['Arcade'],
  controls: 'Keyboard',
  featured: true,
};

describe('deployment catalog', () => {
  it('validates public catalog metadata without deployment fields', () => {
    expect(validateCatalog({ games: [game] })).toEqual({ games: [game] });
  });

  it('rejects unsafe public paths', () => {
    expect(() => validateCatalog({ games: [{ ...game, cover: 'covers/../secret.webp' }] })).toThrow(
      'safe image path',
    );
  });

  it('rejects deployment fields from public metadata', () => {
    expect(() => validateCatalog({ games: [{ ...game, ref: 'private-release' }] })).toThrow(
      'not public catalog metadata',
    );
  });
});
