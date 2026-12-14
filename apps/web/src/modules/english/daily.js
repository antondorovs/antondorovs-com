import { shuffled } from '../../shared/shuffled.js';

export const dailyLimit = 20;
export const wordGoals = [10, 20, 50, 100];
export const supportedWordGoal = goal => wordGoals.includes(goal) || goal === 30 || goal === 40;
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

export const isDay = value => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
  && Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value;

const blankAnswer = { revealed: false, draft: '', wrong: [], choices: null };

export function rememberAttempt(history, { id, day, level, at, mastered }) {
  const previous = history[id] ?? {};
  const counts = [...(previous.counts ?? [0, 0, 0, 0])];
  counts[ratingLevels.indexOf(level)]++;
  const firstDone = mastered && (!previous.firstDone || day < previous.firstDone) ? day : previous.firstDone;
  const lastDone = mastered && (!previous.lastDone || day > previous.lastDone) ? day : previous.lastDone;
  return {
    ...previous, counts, firstDone, lastDone,
    againDay: level === 'Again' && day > (previous.againDay ?? '') ? day : previous.againDay,
    hardDay: level === 'Hard' && day > (previous.hardDay ?? '') ? day : previous.hardDay,
    last: at >= (previous.last?.at ?? 0) ? { day, level, at } : previous.last,
  };
}

export function reviewWeight({ counts, againDay, hardDay }, day) {
  const [again, hard, good, easy] = counts;
  // Opposite grades have equal strength. A new Again still matters after a prior Easy.
  const difficult = 2 * again + hard + 1;
  const confident = good + 2 * easy + 1;
  const recentAgain = againDay >= daysAfter(day, -2) ? 1.6 : 0;
  const recentHard = hardDay >= daysAfter(day, -1) ? 0.8 : 0;
  return 0.2 + 3 * (difficult / (difficult + confident)) ** 2 + recentAgain + recentHard;
}

export function doneToday(history, day) {
  return Object.keys(history).filter(id => history[id].lastDone === day);
}

function drawWords(available, history, day, count, ordered, prioritizeReviews) {
  const old = available.filter(id => history[id]?.counts?.some(Boolean))
    .map(id => ({ id, priority: -Math.log(1 - Math.random()) / reviewWeight(history[id], day) }))
    .sort((a, b) => a.priority - b.priority)
    .map(({ id }) => id);
  const unseen = available.filter(id => !history[id]?.counts?.some(Boolean));
  const fresh = ordered ? unseen : shuffled(unseen);
  const reviewCount = prioritizeReviews ? Math.min(old.length, Math.floor(count / 2)) : 0;
  return [...old.slice(0, reviewCount), ...fresh, ...old.slice(reviewCount)].slice(0, count);
}

const wordQuestions = ids => shuffled(ids.flatMap(id => directions.map(direction => ({ id, direction, needed: 1 }))));

export function startWordRound(cards, history, day, kind = 'daily', ordered = false, goal = dailyLimit) {
  const available = cards.map(card => card.id);
  const today = new Set(available.filter(id => history[id]?.lastDone === day));
  const candidates = available.filter(id => !today.has(id));
  const count = kind === 'daily' ? Math.max(0, goal - today.size) : goal;
  const ids = kind === 'review' ? [...today]
    : drawWords(candidates, history, day, count, ordered, kind === 'daily');
  return { day, kind, goal, ids, pending: wordQuestions(ids), touched: [], ...blankAnswer };
}

export function adjustWordGoal(round, cards, history, day, goal, ordered) {
  if (!round || round.goal === goal || round.day !== day) return round;
  if (round.kind !== 'daily' && round.pending.length) return round;
  const today = new Set(doneToday(history, day));
  const remainingGoal = Math.max(0, goal - today.size);
  if (!round.pending.length) {
    return remainingGoal ? startWordRound(cards, history, day, 'daily', ordered, goal) : { ...round, goal };
  }

  // Keep both directions of any word the learner has already started.
  const outstanding = new Set(round.pending.map(item => item.id));
  const kept = new Set(round.touched.filter(id => outstanding.has(id)));
  if (round.revealed || round.wrong.length) kept.add(round.pending[0].id);
  for (const { id } of round.pending) {
    if (kept.size >= remainingGoal) break;
    kept.add(id);
  }
  const completed = round.ids.filter(id => !outstanding.has(id));
  const candidates = cards.map(card => card.id).filter(id => !today.has(id) && !kept.has(id));
  const newIds = remainingGoal > kept.size
    ? drawWords(candidates, history, day, remainingGoal - kept.size, ordered, true) : [];
  const pending = [...round.pending.filter(item => kept.has(item.id)), ...wordQuestions(newIds)];
  const answer = pending[0] === round.pending[0] ? {} : blankAnswer;
  return { ...round, ...answer, goal, ids: [...completed, ...kept, ...newIds], pending };
}

export function restoreWordRound(saved, cards, day) {
  if (!['daily', 'new', 'review'].includes(saved?.kind) || !isDay(saved.day)
    || !Array.isArray(saved.ids) || !Array.isArray(saved.pending)) return null;
  if (saved.day !== day && !saved.pending.length) return null;
  const available = new Set(cards.map(card => card.id));
  const ids = new Set(saved.ids);
  if (ids.size !== saved.ids.length || saved.ids.some(id => !available.has(id))) return null;
  const seen = new Set();
  for (const item of saved.pending) {
    if (!ids.has(item?.id) || !directions.includes(item.direction) || !Number.isSafeInteger(item.needed) || item.needed < 1) return null;
    const key = item.id + ':' + item.direction;
    if (seen.has(key)) return null;
    seen.add(key);
  }
  const choices = Array.isArray(saved.choices) && saved.choices.length === 4
    && saved.choices.every(choice => typeof choice === 'string') ? saved.choices : null;
  const touched = Array.isArray(saved.touched) ? saved.touched.filter(id => ids.has(id))
    : saved.ids.filter(id => {
      const questions = saved.pending.filter(item => item.id === id);
      return questions.length !== directions.length || questions.some(item => item.needed > 1);
    });
  return {
    day: saved.day, kind: saved.kind, touched, goal: supportedWordGoal(saved.goal) ? saved.goal : dailyLimit, ids: saved.ids, pending: saved.pending,
    revealed: choices !== null && choices.includes(saved.draft) && saved.revealed === true,
    draft: typeof saved.draft === 'string' ? saved.draft : '',
    wrong: Array.isArray(saved.wrong) ? saved.wrong.filter(choice => choices?.includes(choice)) : [],
    choices,
  };
}

function retryPosition(length, level, counts, random) {
  const [again, hard, good, easy] = counts;
  const misses = 2 * again + hard;
  const persistence = Math.log1p(misses) * (misses / (misses + good + 2 * easy + 2));
  const urgency = (level === 'Again' ? 2.6 : 1.3) + Math.min(4, persistence);
  const gap = Math.min(1, length);
  return gap + Math.floor((length + 1 - gap) * random() ** urgency);
}

export function rateWordRound(round, level, day, history, random = Math.random) {
  if (!round.revealed || !round.pending.length || !ratingLevels.includes(level)) return round;
  const [current, ...pending] = round.pending;
  if (level === 'Again' || level === 'Hard') {
    const position = retryPosition(pending.length, level, history?.counts ?? [0, 0, 0, 0], random);
    pending.splice(position, 0, { ...current, needed: current.needed + 1 });
  } else if (current.needed > 1) {
    pending.push({ ...current, needed: current.needed - 1 });
  }
  const touched = round.touched.includes(current.id) ? round.touched : [...round.touched, current.id];
  return { ...round, ...blankAnswer, day, pending, touched };
}

export function legacyWordAttempts(cards, saved) {
  const ids = new Set(cards.map(card => card.id));
  const entries = new Map();
  const remember = (id, day, level, at, mastered) => {
    if (!ids.has(id) || !isDay(day) || !ratingLevels.includes(level)) return;
    const key = 'legacy-' + day + '-' + id;
    const previous = entries.get(key);
    entries.set(key, {
      key, id, day, level: !previous || at >= previous.at ? level : previous.level,
      at: Math.max(at, previous?.at ?? 0), mastered: Boolean(mastered || previous?.mastered),
    });
  };
  for (const entry of [...Object.values(saved?.stats?.ratings ?? {}), ...Object.values(saved?.pendingRatings ?? {})]) {
    if (entry && Number.isSafeInteger(entry.at) && entry.at > 0) {
      remember(entry.id, entry.day, entry.level, entry.at, entry.mastered);
    }
  }
  for (const [id, day] of Object.entries(saved?.stats?.learned ?? saved?.deck?.history ?? {})) {
    if (isDay(day)) remember(id, day, 'Good', Date.parse(day + 'T12:00:00Z'), true);
  }
  for (const item of Array.isArray(saved?.deck?.pending) ? saved.deck.pending : []) {
    const day = saved.deck.day;
    if (item?.repeat && isDay(day)) {
      remember(item.id, day, 'Hard', Date.parse(day + 'T00:00:00Z'), false);
    }
  }
  return [...entries.values()].flatMap(entry => entry.mastered && ['Again', 'Hard'].includes(entry.level)
    ? [{ ...entry, key: entry.key + '-ok', level: 'Good', at: Math.max(1, entry.at - 1) }, { ...entry, mastered: false }]
    : [entry]);
}
