const recordKeys = { tanks: 'tanks:v2', 'ember-court': 'ember-court:returns' };
const keyFor = (gameKey) => `anton-game-best:${recordKeys[gameKey] ?? gameKey}`;
const validScore = (score) => Number.isSafeInteger(score) && score >= 0;

export function readGameRecord(gameKey, storage) {
  try {
    const records = storage ?? window.localStorage;
    const value = records.getItem(keyFor(gameKey));
    if (value === null && gameKey === 'tanks') {
      const legacyScore = Number(records.getItem('anton-game-best:tanks'));
      return validScore(legacyScore) ? Math.floor(legacyScore / 100) : 0;
    }
    const score = Number(value);
    return value !== null && validScore(score) ? score : 0;
  } catch {
    return 0;
  }
}

export function saveGameRecord(gameKey, score, storage) {
  const best = Math.max(readGameRecord(gameKey, storage), validScore(score) ? score : 0);
  try {
    (storage ?? window.localStorage).setItem(keyFor(gameKey), String(best));
  } catch {
    // The result is still available for this session when browser storage is blocked.
  }
  return best;
}
