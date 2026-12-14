import { shuffled } from '../../shared/shuffled.js';

const dailyLimit = 50;
export const directions = ['ru-en', 'en-ru'];
export const ratingLevels = ['Again', 'Hard', 'Good', 'Easy'];

export function localDay(date = new Date()) {
  const pad = number => String(number).padStart(2, '0');
  return [date.getFullYear(), pad(date.getMonth() + 1), pad(date.getDate())].join('-');
}

export function daysAfter(day, days) {
  const date = new Date(day + 'T00:00:00Z');
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

const isDay = value => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
  && Number.isFinite(Date.parse(value));

function restoreSchedule(ids, saved) {
  if (saved?.version === 2) {
    return Object.fromEntries(Object.entries(saved.schedule ?? {}).filter(([id, entry]) =>
      ids.has(id) && isDay(entry?.due) && Number.isInteger(entry?.interval) && entry.interval >= 0));
  }
  return Object.fromEntries(Object.entries(saved?.history ?? {})
    .filter(([id, day]) => ids.has(id) && isDay(day))
    .map(([id, day]) => [id, { due: daysAfter(day, 3), interval: 3 }]));
}

function restoreToday(saved, available, count) {
  if (!Array.isArray(saved.ids) || !Array.isArray(saved.pending)) return null;
  const ids = new Set(saved.ids);
  if (saved.ids.length !== count || ids.size !== count || saved.ids.some(id => !available.has(id))) return null;

  const seen = new Set();
  for (const item of saved.pending) {
    if (!ids.has(item?.id) || !directions.includes(item.direction)) return null;
    const key = item.id + ':' + item.direction;
    if (seen.has(key)) return null;
    seen.add(key);
  }
  const grades = Object.fromEntries(Object.entries(saved.grades ?? {}).filter(([id, grade]) =>
    ids.has(id) && (grade === 'Good' || grade === 'Easy')));
  for (const id of ids) {
    const remaining = directions.filter(direction => seen.has(id + ':' + direction)).length;
    if (Boolean(grades[id]) !== (remaining < directions.length)) return null;
  }
  return {
    ids: saved.ids,
    pending: saved.pending.map(({ id, direction, repeat }) => ({ id, direction, repeat: repeat === true })),
    grades,
    revealed: saved.revealed === true && typeof saved.draft === 'string' && Boolean(saved.draft),
    draft: typeof saved.draft === 'string' ? saved.draft : '',
    wrong: Array.isArray(saved.wrong) ? saved.wrong : [],
    choices: Array.isArray(saved.choices) && saved.choices.length === 4 ? saved.choices : null,
  };
}

export function dailyDeck(cards, day, saved, { ordered = false, limit = dailyLimit } = {}) {
  const available = new Set(cards.map(card => card.id));
  const count = Math.min(available.size, limit);
  const schedule = restoreSchedule(available, saved);
  if (saved?.version === 2 && saved.pending?.length) {
    const session = restoreToday(saved, available, count);
    if (session) return { version: 2, day, schedule, ...session };
  }

  const previousReviews = new Set(saved?.version === 2
    ? (Array.isArray(saved.pending) ? saved.pending.filter(item => item?.repeat).map(item => item.id) : [])
    : Object.keys(saved?.ratings ?? {}).filter(id => ['Hard', 'Medium'].includes(saved.ratings[id])));
  const priority = id => {
    if (previousReviews.has(id)) return 0;
    if (!schedule[id]) return 2;
    return schedule[id].due <= day ? 1 : 3;
  };
  const candidates = ordered ? [...available] : shuffled(available);
  const ids = candidates.sort((a, b) => priority(a) - priority(b)
    || (schedule[a]?.due ?? '').localeCompare(schedule[b]?.due ?? '')).slice(0, count);
  const pending = shuffled(ids.flatMap(id =>
    directions.map(direction => ({ id, direction, repeat: false }))));
  return { version: 2, day, ids, pending, schedule, grades: {}, revealed: false, draft: '', wrong: [], choices: null };
}

export function rate(deck, level) {
  if (!deck.revealed || !deck.pending.length || !ratingLevels.includes(level)) return deck;
  const [current, ...pending] = deck.pending;
  const id = current.id;
  let { grades, schedule } = deck;

  if (level === 'Again' || level === 'Hard') {
    const position = level === 'Again' ? Math.min(3, pending.length) : pending.length;
    pending.splice(position, 0, { ...current, repeat: true });
    const interval = level === 'Again' ? 0 : schedule[id]?.interval ?? 0;
    schedule = { ...schedule, [id]: { due: deck.day, interval } };
  } else {
    // Both directions must pass. The weaker of the two passing grades sets the next date.
    const grade = grades[id] === 'Good' ? 'Good' : level;
    grades = { ...grades, [id]: grade };
    if (!pending.some(item => item.id === id)) {
      const multiplier = grade === 'Easy' ? 3 : 2;
      const firstInterval = grade === 'Easy' ? 3 : 1;
      const limit = grade === 'Easy' ? 365 : 90;
      const interval = Math.max(firstInterval, Math.min(limit, (schedule[id]?.interval ?? 0) * multiplier));
      schedule = { ...schedule, [id]: { due: daysAfter(deck.day, interval), interval } };
    }
  }

  return { ...deck, pending, schedule, grades, revealed: false, draft: '', wrong: [], choices: null };
}

export function rateAndContinue(cards, deck, level, day = localDay()) {
  if (!deck.revealed || !ratingLevels.includes(level)) return deck;
  const rated = rate({ ...deck, day }, level);
  return rated.pending.length ? rated : dailyDeck(cards, day, rated);
}
