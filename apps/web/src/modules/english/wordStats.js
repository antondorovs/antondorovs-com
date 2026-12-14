import { localDay, ratingLevels } from './daily.js';

const datePattern = /^\d{4}-\d{2}-\d{2}$/;
const idPattern = /^[a-z0-9][a-z0-9-]{0,127}$/;
const windowDays = 14;

function dayOffset(day, offset) {
  const date = new Date(day + 'T12:00:00Z');
  date.setUTCDate(date.getUTCDate() + offset);
  return date.toISOString().slice(0, 10);
}

export function statsKey(entry) {
  return entry.day + ':' + entry.id;
}

function mergeRatings(previous, entries, now) {
  const minDay = dayOffset(now, 1 - windowDays);
  const ratings = {};
  for (const entry of [...Object.values(previous ?? {}), ...entries]) {
    if (!entry || !datePattern.test(entry.day) || entry.day < minDay
      || !idPattern.test(entry.id) || !ratingLevels.includes(entry.level)
      || !Number.isSafeInteger(entry.at)) continue;
    const key = statsKey(entry);
    if (!ratings[key] || ratings[key].at <= entry.at) ratings[key] = entry;
  }
  return ratings;
}

export function mergeStats(previous, entries = [], newLearned = {}, day = localDay()) {
  const ratings = mergeRatings(previous?.ratings, entries, day);
  const learned = { ...previous?.learned };
  for (const [id, firstDay] of Object.entries(newLearned)) {
    if (idPattern.test(id) && datePattern.test(firstDay) && (!learned[id] || learned[id] > firstDay)) {
      learned[id] = firstDay;
    }
  }
  return { ratings, learned };
}

export function recordWordRating(previous, entry, day = entry.day) {
  const learned = entry.mastered ? { [entry.id]: entry.day } : {};
  const next = mergeStats(previous, [entry], learned, day);
  return next;
}

export function currentWordStats(stats, day = localDay()) {
  const counts = Object.fromEntries(ratingLevels.map(level => [level, 0]));
  for (const entry of Object.values(stats.ratings)) {
    if (entry.day === day) counts[entry.level]++;
  }
  const dates = Object.values(stats.learned);
  const history = Array.from({ length: 7 }, (_, index) => {
    const date = dayOffset(day, index - 6);
    return { date, total: dates.filter(first => first <= date).length };
  });
  return {
    counts, history, learned: history.at(-1).total,
    today: dates.filter(first => first === day).length,
  };
}
