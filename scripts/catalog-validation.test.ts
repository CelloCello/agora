import { describe, expect, it } from 'vitest';
import { buildMatrix, validateCatalog } from './catalog-validation.mjs';

const game = {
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
};

describe('deployment catalog', () => {
  it('creates a minimal build matrix', () => {
    const catalog = validateCatalog({ games: [game] });
    expect(buildMatrix(catalog)).toEqual({
      include: [{ id: 'downstairs', repository: 'CelloCello/downstairs', ref: 'main' }],
    });
  });

  it('rejects traversal in deployment fields', () => {
    expect(() => validateCatalog({ games: [{ ...game, ref: '../main' }] })).toThrow(
      'safe Git reference',
    );
    expect(() => validateCatalog({ games: [{ ...game, cover: 'covers/../secret.webp' }] })).toThrow(
      'safe image path',
    );
  });
});
