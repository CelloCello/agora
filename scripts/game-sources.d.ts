import type { GameCatalog } from '../src/data/catalog';

export interface GameSource {
  repository: string;
  ref: string;
}

export function validateGameSources(
  value: unknown,
  catalog: GameCatalog,
): Record<string, GameSource>;
export function readGameSources(
  rawValue: string | undefined,
  catalog: GameCatalog,
): Record<string, GameSource>;
