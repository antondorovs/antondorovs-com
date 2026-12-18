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

export function shouldResizeWords(round, goal, now) {
  return round.kind !== 'review' && round.pending.length > 0 && round.goal !== goal && now < cutoff(round);
}

export function resumeWords({ saved, cards, history, day, goal, ordered, migrate, choices, now = Date.now() }) {
  const previous = restoreWordRound(saved, cards);
  const restored = previous && !expired(previous, day, now) ? previous : null;
  let round = restored;
  let credit;
  if (!round) {
    if (previous && (!migrate || previous.dayEndsAt)) credit = new Set();
    round = startWordRound(cards, history, day, 'daily', ordered, goal, previous, credit);
    // On reload this new goal must not inherit calendar credit from a late
    // finish. Starting the lesson recalculates the cutoff on that device.
    if (previous?.dayEndsAt) round.dayEndsAt = nextMidnight(day);
  }
  // Older clients sometimes saved only the remaining part of the daily goal.
  if (round.kind === 'daily' && !credit && (!restored || (migrate && !round.dayEndsAt))) {
    const available = new Set(cards.map(card => card.id));
    credit = new Set(doneToday(history, day).filter(id => available.has(id)));
  }
  if (shouldResizeWords(round, goal, now) || (credit?.size && round.pending.length > 0)) {
    round = adjustWordGoal(round, cards, history, goal, ordered, credit);
  }
  const value = prepareWord(round, choices);
  // Retire any pending rollover notice saved by a previous client.
  return { value, changed: migrate || value !== restored || Boolean(saved?.notice) };
}

export function beginWords({ saved, cards, history, day, size, ordered, choices, now }) {
  if (saved.pending.length && !waitingToStart(saved)) return saved;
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
