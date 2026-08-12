import type { GameCatalog } from '../src/data/catalog';

export function validateCatalog(value: unknown): GameCatalog;
export function buildMatrix(catalog: GameCatalog): {
  include: Array<{ id: string; repository: string; ref: string }>;
};
