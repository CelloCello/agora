export interface GameEntry {
  id: string;
  title: string;
  tagline: string;
  description: string;
  repository: string;
  ref: string;
  cover: string;
  genres: string[];
  controls: string;
  featured: boolean;
}

export interface GameCatalog {
  games: GameEntry[];
}

const ID_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const REPOSITORY_PATTERN = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/;
const REF_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._/-]*$/;
const COVER_PATTERN = /^covers\/[A-Za-z0-9][A-Za-z0-9._/-]*\.(?:avif|png|webp)$/;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function requiredString(value: unknown, field: string): string {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new Error(`${field} must be a non-empty string.`);
  }

  return value;
}

function parseGame(value: unknown, index: number): GameEntry {
  if (!isRecord(value)) throw new Error(`games[${index}] must be an object.`);

  const prefix = `games[${index}]`;
  const id = requiredString(value.id, `${prefix}.id`);
  const repository = requiredString(value.repository, `${prefix}.repository`);
  const ref = requiredString(value.ref, `${prefix}.ref`);
  const cover = requiredString(value.cover, `${prefix}.cover`);

  if (!ID_PATTERN.test(id)) throw new Error(`${prefix}.id must be a safe lowercase slug.`);
  if (!REPOSITORY_PATTERN.test(repository)) {
    throw new Error(`${prefix}.repository must use the owner/repo format.`);
  }
  if (!REF_PATTERN.test(ref) || ref.includes('..') || ref.includes('//')) {
    throw new Error(`${prefix}.ref is not a safe Git reference.`);
  }
  if (!COVER_PATTERN.test(cover) || cover.includes('..') || cover.includes('//')) {
    throw new Error(`${prefix}.cover must be a safe image path under covers/.`);
  }
  if (!Array.isArray(value.genres) || value.genres.length === 0) {
    throw new Error(`${prefix}.genres must contain at least one genre.`);
  }

  const genres = value.genres.map((genre, genreIndex) =>
    requiredString(genre, `${prefix}.genres[${genreIndex}]`),
  );

  if (typeof value.featured !== 'boolean') {
    throw new Error(`${prefix}.featured must be a boolean.`);
  }

  return {
    id,
    title: requiredString(value.title, `${prefix}.title`),
    tagline: requiredString(value.tagline, `${prefix}.tagline`),
    description: requiredString(value.description, `${prefix}.description`),
    repository,
    ref,
    cover,
    genres,
    controls: requiredString(value.controls, `${prefix}.controls`),
    featured: value.featured,
  };
}

export function parseCatalog(value: unknown): GameCatalog {
  if (!isRecord(value) || !Array.isArray(value.games)) {
    throw new Error('Catalog must contain a games array.');
  }

  const games = value.games.map(parseGame);
  const ids = new Set<string>();
  let featuredCount = 0;

  for (const game of games) {
    if (ids.has(game.id)) throw new Error(`Duplicate game id: ${game.id}.`);
    ids.add(game.id);
    if (game.featured) featuredCount += 1;
  }

  if (games.length > 0 && featuredCount !== 1) {
    throw new Error('A non-empty catalog must have exactly one featured game.');
  }

  return { games };
}

export function siteUrl(baseUrl: string, path: string): string {
  const base = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
  return `${base}${path.replace(/^\/+/, '')}`;
}
