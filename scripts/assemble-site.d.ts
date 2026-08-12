import type { GameCatalog } from '../src/data/catalog';

export function assembleSite(options: {
  catalog: GameCatalog;
  shellDirectory: string;
  gamesDirectory: string;
  outputDirectory: string;
}): Promise<string>;
