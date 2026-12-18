import { adjustWordGoal, doneToday, restoreWordRound, startWordRound } from '../english/daily.js';

const grace = 5 * 60 * 1000;

export function waitingToStart(round) {
  return round.kind === 'daily' && !round.lastActivityAt && !round.turn && !round.touched.length
    && !round.revealed && !round.wrong.length && round.pending.length > 0
    && round.pending.length === round.ids.length * 2;
}

// A calendar day can last 23 or 25 hours. Freeze the cutoff when practice
// starts so opening another device cannot move the goal's deadline.
export function nextMidnight(day) {
  const [year, month, date] = day.split('-').map(Number);
  return new Date(year, month - 1, date + 1).getTime();
}

function deviceZone() {
  try { return Intl.DateTimeFormat().resolvedOptions().timeZone; } catch { return null; }
}

export function dayEnd(day, now, zone = deviceZone()) {
  return zone ? nextMidnight(day) : now + 24 * 60 * 60 * 1000;
}

export const cutoff = round => round.dayEndsAt ?? nextMidnight(round.day);

export function wordDeadline(round) {
  const midnight = cutoff(round);
  const last = round.lastActivityAt ?? 0;
  if (last < midnight - grace || (!round.pending.length && last < midnight)) return midnight;
  return Math.max(last, midnight) + grace;
}

export function expired(round, day, now) {
  if (round.dayEndsAt) return now >= wordDeadline(round);
  return round.day < day && (!round.lastActivityAt || now >= wordDeadline(round));
}

function completedIds(round) {
  const unfinished = new Set(round.pending.map(item => item.id));
  return new Set(round.ids.filter(id => !unfinished.has(id)));
}

export function acknowledgeNotice(round) {
  if (!round.notice) return round;
  const { notice, ...welcome } = round;
  return welcome;
}

export function resumeWords({ saved, cards, history, day, goal, ordered, migrate, choices, now = Date.now() }) {
  const previous = restoreWordRound(saved, cards);
  const restored = previous && !expired(previous, day, now) ? previous : null;
  // An extra set has its own size. A changed preference must not undo a reward.
  let round = restored;
  let credit;
  if (!round) {
    if (previous && (!migrate || previous.dayEndsAt)) credit = new Set();
    round = startWordRound(cards, history, day, 'daily', ordered, goal, previous, credit);
    // On reload this new goal must not inherit calendar credit from a late
    // finish. Starting the lesson recalculates the cutoff on that device.
    if (previous?.dayEndsAt) round.dayEndsAt = nextMidnight(day);
    if (previous?.notice) round.notice = previous.notice;
    else if (previous?.kind === 'daily' && previous.pending.length && !waitingToStart(previous)) {
      round.notice = { done: completedIds(previous).size, total: previous.goal };
    }
  } else if (round.kind === 'daily' && round.pending.length && round.goal !== goal && now < cutoff(round)) {
    credit = completedIds(round);
    round = adjustWordGoal(round, cards, history, round.day, goal, ordered, credit);
    if (previous.notice) round.notice = previous.notice;
    if (previous.dayEndsAt) round.dayEndsAt = previous.dayEndsAt;
    if (previous.lastActivityAt) round.lastActivityAt = previous.lastActivityAt;
  }
  if (round.kind === 'daily' && (round !== restored || (migrate && !round.dayEndsAt))) {
    const available = new Set(cards.map(card => card.id));
    const done = credit ?? new Set(doneToday(history, day).filter(id => available.has(id)));
    const pendingIds = new Set(round.pending.map(item => item.id));
    // Older clients sometimes saved only the remaining part of the daily goal.
    const missingProgress = [...done].some(id => !round.ids.includes(id) || pendingIds.has(id));
    if (missingProgress && (round.pending.length || done.size < goal)) {
      const remaining = Math.max(0, goal - done.size);
      const pool = round.ids.filter(id => pendingIds.has(id) && !done.has(id));
      const selected = new Set([...round.touched, round.pending[0]?.id, ...pool]
        .filter(id => pendingIds.has(id) && !done.has(id)));
      const keep = new Set([...selected].slice(0, remaining));
      const pending = round.pending.filter(item => keep.has(item.id));
      if (keep.size < remaining) {
        const extra = startWordRound(cards.filter(card => !keep.has(card.id)), history, day,
          'daily', ordered, goal - keep.size);
        extra.ids.forEach(id => keep.add(id));
        pending.push(...extra.pending);
      }
      const same = pending[0] === round.pending[0];
      round = {
        ...round, pending, ids: [...done, ...keep], touched: round.touched.filter(id => keep.has(id) || done.has(id)),
        ...(!same && { choices: null, draft: '', revealed: false, wrong: [] }),
      };
    }
  }
  const value = prepareWord(round, choices);
  return { value, changed: migrate || value !== restored };
}

export function beginWords({ saved, cards, history, day, size, ordered, choices, now }) {
  if (saved.notice || (saved.pending.length && !waitingToStart(saved))) return saved;
  const daily = waitingToStart(saved) || now >= cutoff(saved);
  const deck = waitingToStart(saved) && saved.day === day && saved.goal === size ? saved
    : startWordRound(cards, history, daily ? day : saved.day, daily ? 'daily' : 'new', ordered, size, saved,
      daily ? new Set() : undefined);
  const dayEndsAt = daily ? dayEnd(day, now) : cutoff(saved);
  return prepareWord({ ...deck, lastActivityAt: now, dayEndsAt }, choices);
}

export function prepareWord(round, choices) {
  if (round.choices || !round.pending.length || waitingToStart(round)) return round;
  return { ...round, choices: choices(round.pending[0], round.day) };
}
