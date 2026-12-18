import { adjustWordGoal, doneToday, restoreWordRound, startWordRound } from '../english/daily.js';

export function waitingToStart(round) {
  return round.kind === 'daily' && !round.lastActivityAt && !round.turn && !round.touched.length
    && !round.revealed && !round.wrong.length && round.pending.length > 0
    && round.pending.length === round.ids.length * 2;
}

// Local calendar days can last 23 or 25 hours.
export function nextMidnight(day) {
  const [year, month, date] = day.split('-').map(Number);
  return new Date(year, month - 1, date + 1).getTime();
}

export function expired(round, day) {
  // A saved timestamp may belong to another time zone. Never roll a newer
  // synced session back to yesterday on a device whose clock is behind.
  return round.day < day;
}

export function shouldResizeWords(round, goal) {
  return round.kind !== 'review' && round.pending.length > 0 && round.goal !== goal;
}

export function resumeWords({ saved, cards, history, day, goal, ordered, migrate, choices }) {
  const previous = restoreWordRound(saved, cards);
  const restored = previous && !expired(previous, day) ? previous : null;
  let round = restored;
  let credit;
  if (!round) {
    if (previous && (!migrate || previous.dayEndsAt)) credit = new Set();
    round = startWordRound(cards, history, day, 'daily', ordered, goal, previous, credit);
    // Keep the snapshot marker for clients that migrate older partial goals.
    if (previous?.dayEndsAt) round.dayEndsAt = nextMidnight(day);
  }
  // Older clients sometimes saved only the remaining part of the daily goal.
  if (round.kind === 'daily' && !credit && (!restored || (migrate && !round.dayEndsAt))) {
    const available = new Set(cards.map(card => card.id));
    credit = new Set(doneToday(history, day).filter(id => available.has(id)));
  }
  if (shouldResizeWords(round, goal) || (credit?.size && round.pending.length > 0)) {
    round = adjustWordGoal(round, cards, history, goal, ordered, credit);
  }
  const value = prepareWord(round, choices);
  // Retire any pending rollover notice saved by a previous client.
  return { value, changed: migrate || value !== restored || Boolean(saved?.notice) };
}

export function beginWords({ saved, cards, history, day, size, ordered, choices, now }) {
  if (saved.pending.length && !waitingToStart(saved)) return saved;
  const daily = waitingToStart(saved) || expired(saved, day);
  const deck = waitingToStart(saved) && saved.day === day && saved.goal === size ? saved
    : startWordRound(cards, history, daily ? day : saved.day, daily ? 'daily' : 'new', ordered, size, saved,
      daily ? new Set() : undefined);
  const dayEndsAt = nextMidnight(deck.day);
  return prepareWord({ ...deck, lastActivityAt: now, dayEndsAt }, choices);
}

export function prepareWord(round, choices) {
  if (round.choices || !round.pending.length || waitingToStart(round)) return round;
  return { ...round, choices: choices(round.pending[0], round.day) };
}
