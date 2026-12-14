import { isCorrect } from './answers.js';

export function newSeries(series, previous) {
  return {
    seriesId: series.id,
    pending: series.tasks.map(task => task.id),
    errors: [],
    review: false,
    feedback: null,
    streak: previous?.streak ?? 0,
    best: previous?.best ?? 0,
    previousCorrect: previous ? previous.previousCorrect + previous.firstCorrect : 0,
    firstCorrect: 0,
  };
}

export function checkAnswer(round, task, input) {
  if (round.feedback || !input.trim() || task.id !== round.pending[0]) return round;
  const correct = isCorrect(task, input);
  const streak = correct ? round.streak + 1 : 0;
  return {
    ...round, streak, best: Math.max(streak, round.best),
    feedback: { input, correct },
    firstCorrect: round.firstCorrect + Number(correct && !round.review),
    errors: !correct && !round.review ? [...round.errors, task.id] : round.errors,
  };
}

export function tryGrammarChoice(round, task, input, choices) {
  const wrong = round.wrong ?? [];
  if (round.feedback || task.id !== round.pending[0] || !task.choices.includes(input) || wrong.includes(input)) {
    return round;
  }
  if (!isCorrect(task, input)) return { ...round, wrong: [...wrong, input], choices, streak: 0 };

  const answered = checkAnswer(round, task, input);
  if (!wrong.length || round.review) return { ...answered, choices };
  return {
    ...answered, choices, firstCorrect: round.firstCorrect,
    errors: [...new Set([...round.errors, task.id])],
  };
}

export function randomTopic(topics, currentId) {
  const others = topics.filter(topic => topic.id !== currentId);
  return others[Math.floor(Math.random() * others.length)] ?? topics[0];
}

export function topicResult(round, count) {
  return { correct: round.firstCorrect, incorrect: count - round.firstCorrect };
}

export function advance(round, reviewErrors = true) {
  if (!round.feedback) return round;
  const [id, ...pending] = round.pending;
  if (round.review && !round.feedback.correct) pending.push(id);
  if (reviewErrors && !round.review && !pending.length && round.errors.length) {
    return { ...round, pending: round.errors, review: true, feedback: null, wrong: [], choices: null };
  }
  return { ...round, pending, feedback: null, wrong: [], choices: null };
}

export function restore(lesson, raw) {
  const fresh = {
    round: newSeries(lesson.series[0]), writing: '',
  };
  if (!raw) return fresh;
  try {
    const { round, writing } = JSON.parse(raw);
    const current = lesson.series.find(series => series.id === round.seriesId);
    const validIds = (ids, items) => Array.isArray(ids) && ids.every(id => items.some(item => item.id === id));
    if (!current || !validIds(round.pending, current.tasks) || !validIds(round.errors, current.tasks)
      || (round.review && !round.errors.length)
      || ![round.streak, round.best, round.firstCorrect, round.previousCorrect].every(Number.isInteger)
      || (round.feedback && typeof round.feedback.input !== 'string')) return fresh;
    return { round, writing: typeof writing === 'string' ? writing : '' };
  } catch {
    return fresh;
  }
}
