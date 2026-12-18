import { shuffled } from '../../shared/shuffled.js';

export const dailyLimit = 30;
export const wordGoals = [10, 20, 30, 50, 100];
export const supportedWordGoal = goal => wordGoals.includes(goal) || goal === 40;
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

function drawWords(available, history, day, count, ordered, previous) {
  if (!count) return [];
  const last = new Set(previous?.ids);
  const seen = id => last.has(id) || history[id]?.lastDone || history[id]?.counts?.some(Boolean);
  const old = available.filter(seen)
    .map(id => {
      const weight = history[id]?.counts ? reviewWeight(history[id], day) : 1;
      return { id, priority: -Math.log(1 - Math.random()) / weight };
    })
    .sort((a, b) => a.priority - b.priority)
    .map(({ id }) => id);
  const unseen = available.filter(id => !seen(id));
  const fresh = ordered ? unseen : shuffled(unseen);
  if (previous) {
    // Pre-upgrade sessions only have the dates of the last difficult grades.
    const difficult = new Set(previous.difficult ?? previous.ids.filter(id => {
      const record = history[id];
      return record?.lastDone && (record.againDay === record.lastDone || record.hardDay === record.lastDone);
    }));
    const recent = old.filter(id => difficult.has(id));
    const earlier = old.filter(id => !last.has(id) && history[id]?.lastDone !== day);
    // Revisit about four out of five problem words, up to a third of the set.
    // Reserve a sixth for older reviews, then fill with new words when available.
    const retries = Math.min(Math.ceil(recent.length * 0.8), Math.floor(count / 3));
    const reviews = earlier.slice(0, Math.round(count / 6));
    const ranked = [...recent.slice(0, retries), ...reviews, ...fresh, ...earlier, ...recent, ...old];
    return [...new Set(ranked)].slice(0, count);
  }
  const reviewCount = Math.min(old.length, Math.floor(count / 2));
  return [...old.slice(0, reviewCount), ...fresh, ...old.slice(reviewCount)].slice(0, count);
}

const wordQuestions = ids => shuffled(ids.flatMap(id => directions.map(direction => ({ id, direction, needed: 1 }))));

export function startWordRound(cards, history, day, kind = 'daily', ordered = false, goal = dailyLimit, previous, credit) {
  const available = cards.map(card => card.id);
  const daily = kind === 'daily';
  const candidates = daily ? available.filter(id => !credit?.has(id) && history[id]?.lastDone !== day) : available;
  // Calendar statistics include words finished after midnight for yesterday's
  // goal. Only completions belonging to this goal reduce its size.
  const alreadyDone = credit?.size ?? (available.length - candidates.length);
  const count = Math.max(0, goal - alreadyDone);
  let ids;
  if (daily && previous?.pending.length) {
    // Keep unfinished words first, but start both directions from scratch. The
    // order of ids also preserves these priorities if the learner picks fewer.
    const unfinished = new Set(previous.pending.map(item => item.id));
    const eligible = new Set(candidates);
    const priority = [...(previous.difficult ?? []), ...previous.touched, ...previous.ids];
    const carry = [...new Set(priority)].filter(id => unfinished.has(id) && eligible.has(id)).slice(0, count);
    const last = new Set(previous.ids);
    const remaining = count - carry.length;
    const pool = candidates.filter(id => !last.has(id));
    const fresh = drawWords(pool, history, day, remaining, ordered);
    const fallback = candidates.filter(id => last.has(id) && !unfinished.has(id));
    ids = [...carry, ...fresh, ...fallback.slice(0, remaining - fresh.length)];
  } else {
    ids = drawWords(candidates, history, day, count, ordered, daily ? null : previous ?? { ids: [] });
  }
  if (credit && ids.length < count) {
    const used = new Set([...credit, ...ids]);
    ids.push(...available.filter(id => !used.has(id)).slice(0, count - ids.length));
  }
  return { day, kind, goal, ids, pending: wordQuestions(ids), touched: [], difficult: [], turn: 0, ...blankAnswer };
}

export function adjustWordGoal(round, cards, history, goal, ordered, credit = new Set()) {
  // Count only this round's completed words. Legacy daily snapshots may also
  // need credit for words omitted from the saved queue.
  const pendingIds = new Set(round.pending.map(item => item.id));
  const keep = new Set(round.ids.filter(id => !pendingIds.has(id)));
  const completed = keep.size;
  for (const id of credit) keep.add(id);
  if (round.goal === goal && keep.size === completed) return round;

  // Keep the visible question first, then prioritize difficult and started
  // words. Filter the existing queue so directions and retry counts survive.
  const current = round.choices ? [round.pending[0].id] : [];
  const priority = [...current, ...(round.difficult ?? []), ...round.touched, ...round.ids];
  for (const id of priority) {
    if (keep.size >= goal) break;
    if (pendingIds.has(id)) keep.add(id);
  }
  const pending = round.pending.filter(item => keep.has(item.id) && !credit.has(item.id));
  if (keep.size < goal) {
    const pool = cards.filter(card => !keep.has(card.id));
    const extra = startWordRound(pool, history, round.day, round.kind, ordered, goal - keep.size, undefined, new Set());
    extra.ids.forEach(id => keep.add(id));
    pending.push(...extra.pending);
  }
  return {
    ...round, goal, ids: [...keep], pending,
    touched: round.touched.filter(id => keep.has(id)),
    ...(round.difficult && { difficult: round.difficult.filter(id => keep.has(id)) }),
    ...(pending[0] !== round.pending[0] && blankAnswer),
  };
}

export function restoreWordRound(saved, cards, day = saved?.day) {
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
    ...(Number.isSafeInteger(saved.lastActivityAt) && saved.lastActivityAt > 0 && { lastActivityAt: saved.lastActivityAt }),
    ...(Number.isSafeInteger(saved.dayEndsAt) && saved.dayEndsAt > 0 && { dayEndsAt: saved.dayEndsAt }),
    ...(Array.isArray(saved.difficult) && { difficult: saved.difficult.filter(id => ids.has(id)) }),
    turn: Number.isSafeInteger(saved.turn) && saved.turn >= 0 ? saved.turn : 0,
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
  let difficult = round.difficult;
  if (level === 'Again' || level === 'Hard') {
    if (difficult && !difficult.includes(current.id)) difficult = [...difficult, current.id];
    const position = retryPosition(pending.length, level, history?.counts ?? [0, 0, 0, 0], random);
    pending.splice(position, 0, { ...current, needed: current.needed + 1 });
  } else if (current.needed > 1) {
    pending.push({ ...current, needed: current.needed - 1 });
  }
  const touched = round.touched.includes(current.id) ? round.touched : [...round.touched, current.id];
  return { ...round, ...blankAnswer, day, pending, touched, difficult, turn: (round.turn ?? 0) + 1 };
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
