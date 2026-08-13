const ID_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const REPOSITORY_PATTERN = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/;
const REF_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._/-]*$/;

function isRecord(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function requiredString(value, field) {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new Error(`${field} must be a non-empty string.`);
  }
  return value;
}

export function validateGameSources(value, catalog) {
  if (!isRecord(value)) throw new Error('Game sources must be an object keyed by public game id.');

  const expectedIds = new Set(catalog.games.map((game) => game.id));
  const sourceIds = Object.keys(value);

  for (const id of sourceIds) {
    if (!ID_PATTERN.test(id)) throw new Error('Game source ids must be safe lowercase slugs.');
    if (!expectedIds.has(id)) throw new Error(`Game sources contain unknown public id: ${id}.`);
  }

  for (const id of expectedIds) {
    if (!(id in value)) throw new Error(`Game sources are missing public id: ${id}.`);
  }

  return Object.fromEntries(
    sourceIds.map((id) => {
      const source = value[id];
      if (!isRecord(source)) throw new Error(`Game source ${id} must be an object.`);

      const repository = requiredString(source.repository, `Game source ${id} repository`);
      const ref = requiredString(source.ref, `Game source ${id} ref`);

      if (!REPOSITORY_PATTERN.test(repository)) {
        throw new Error(`Game source ${id} repository must use the owner/repo format.`);
      }
      if (!REF_PATTERN.test(ref) || ref.includes('..') || ref.includes('//')) {
        throw new Error(`Game source ${id} ref is not a safe Git reference.`);
      }

      return [id, { repository, ref }];
    }),
  );
}

export function readGameSources(rawValue, catalog) {
  if (!rawValue) throw new Error('The game sources secret is not configured.');

  let value;
  try {
    value = JSON.parse(rawValue);
  } catch {
    throw new Error('The game sources secret is not valid JSON.');
  }

  return validateGameSources(value, catalog);
}
