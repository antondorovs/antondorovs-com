import { adjustWordGoal, doneToday, restoreWordRound, startWordRound } from '../english/daily.js';

// Old clients kept only the uncompleted portion on a second device. Rebuild
// the original denominator once, preserving the order and all partial passes.
export function resumeWords({ saved, cards, history, day, goal, ordered, migrate, choices }) {
  const previous = restoreWordRound(saved, cards, day);
  const untouched = previous?.kind === 'daily' && !previous.turn && !previous.touched.length
    && !previous.revealed && !previous.wrong.length;
  const restored = untouched && previous.day !== day ? null : previous;
  let round = restored ? adjustWordGoal(restored, cards, history, day, goal, ordered)
    : startWordRound(cards, history, day, 'daily', ordered, goal);
  if (round.kind === 'daily' && round.day === day && (migrate || round !== restored)) {
    const available = new Set(cards.map(card => card.id));
    const done = new Set(doneToday(history, day).filter(id => available.has(id)));
    const pendingIds = new Set(round.pending.map(item => item.id));
    // A session spanning midnight already includes yesterday's completed words.
    // Only merge daily history when another client has made progress we lack.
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

export function prepareWord(round, choices) {
  if (round.choices || !round.pending.length) return round;
  return { ...round, choices: choices(round.pending[0], round.day) };
}
