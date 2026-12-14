import { isCorrect } from './answers.js';
import { shuffled } from '../../shared/shuffled.js';
import { daysAfter } from './daily.js';

function buildRound(topic, tasks) {
  return {
    version: 2,
    seriesId: topic.id,
    order: tasks.map(task => task.id),
    page: 0,
    finished: false,
    answers: Object.fromEntries(tasks.map(task => [
      task.id, { choices: shuffled(task.choices), wrong: [], solved: false, hadError: false },
    ])),
  };
}

export function startTopic(topic, seen = []) {
  const seenIds = new Set(seen);
  const available = topic.tasks.filter(task => !seenIds.has(task.id));
  const size = topic.batchSize ?? topic.tasks.length;
  return buildRound(topic, shuffled(available.length >= size ? available : topic.tasks).slice(0, size));
}

export function nextGrammarSet(session, topic) {
  const previous = session.round;
  const seen = {
    ...session.seen,
    [previous.seriesId]: [...new Set([...(session.seen?.[previous.seriesId] ?? []), ...previous.order])],
  };
  const pool = new Set(topic.tasks.map(task => task.id));
  if (seen[topic.id]?.filter(id => pool.has(id)).length >= pool.size) delete seen[topic.id];
  return { ...session, seen, round: startTopic(topic, seen[topic.id]) };
}

export function answerQuestion(round, task, choice) {
  const answer = round.answers[task.id];
  if (round.finished || task.id !== round.order[round.page] || answer.solved
    || !answer.choices.includes(choice) || answer.wrong.includes(choice)) return round;

  const result = isCorrect(task, choice)
    ? { ...answer, solved: true }
    : { ...answer, wrong: [...answer.wrong, choice] };
  return { ...round, answers: { ...round.answers, [task.id]: result } };
}

export function grammarScore(round) {
  const solved = Object.values(round.answers).filter(answer => answer.solved);
  const mistakes = solved.filter(answer => answer.hadError || answer.wrong.length).length;
  return { answered: solved.length, mistakes, firstTry: solved.length - mistakes };
}

export function recordGrammarChoice(session, task, choice, day) {
  const round = answerQuestion(session.round, task, choice);
  if (round === session.round) return session;

  const previous = session.round.answers[task.id];
  if (previous.wrong.length || previous.hadError) return { ...session, round };

  const counts = session.history[day] ?? { correct: 0, total: 0 };
  return {
    ...session,
    round,
    history: {
      ...session.history,
      [day]: {
        correct: counts.correct + (round.answers[task.id].solved ? 1 : 0),
        total: counts.total + 1,
      },
    },
  };
}

export function grammarWeek(history, day) {
  return Array.from({ length: 7 }, (_, index) => {
    const date = daysAfter(day, index - 6);
    const { correct = 0, total = 0 } = history[date] ?? {};
    const percent = total ? Math.round(correct / total * 100) : null;
    return { date, correct, total, percent };
  });
}

function sameQuestions(ids, expected) {
  return Array.isArray(ids) && ids.length === expected.length && new Set(ids).size === expected.length
    && ids.every(id => expected.includes(id));
}

export function restoreTopic(topic, saved) {
  if (saved?.seriesId !== topic.id) return startTopic(topic);

  const size = topic.batchSize ?? topic.tasks.length;
  if (saved.version === 2) {
    if (!Array.isArray(saved.order) || !sameQuestions(saved.order, saved.order)) return startTopic(topic);
    const upgrading = saved.order.length === topic.previousBatchSize && saved.order.length < size;
    if (saved.order.length !== size && !upgrading) return startTopic(topic);
    const catalog = new Map(topic.tasks.map(task => [task.id, task]));
    const tasks = saved.order.map(id => catalog.get(id));
    if (tasks.some(task => !task)) return startTopic(topic);
    if (upgrading) {
      const included = new Set(saved.order);
      tasks.push(...shuffled(topic.tasks.filter(task => !included.has(task.id))).slice(0, size - tasks.length));
    }
    const fresh = buildRound(topic, tasks);
    for (const task of tasks) {
      const previous = saved.answers?.[task.id];
      if (!sameQuestions(previous?.choices, task.choices)) continue;
      fresh.answers[task.id] = {
        choices: previous.choices,
        wrong: Array.isArray(previous.wrong)
          ? [...new Set(previous.wrong.filter(choice => task.choices.includes(choice) && !isCorrect(task, choice)))]
          : [],
        solved: previous.solved === true,
        hadError: previous.hadError === true,
      };
    }
    return {
      ...fresh,
      page: upgrading && saved.finished === true ? saved.order.length
        : Number.isInteger(saved.page) && saved.page >= 0 && saved.page < saved.order.length ? saved.page : 0,
      finished: saved.finished === true && grammarScore(fresh).answered === size,
    };
  }

  // Earlier versions saved only the remaining questions and their current answer.
  const fresh = buildRound(topic, topic.tasks.slice(0, size));
  const pending = saved.pending;
  if (!Array.isArray(pending) || pending.some(id => !fresh.order.includes(id))
    || new Set(pending).size !== pending.length) return fresh;
  const completed = fresh.order.filter(id => saved.review || !pending.includes(id));
  const errors = Array.isArray(saved.errors) ? saved.errors : [];
  for (const id of completed) {
    fresh.answers[id].solved = true;
    fresh.answers[id].hadError = errors.includes(id);
  }
  if (!saved.review && pending.length) {
    const task = topic.tasks.find(item => item.id === pending[0]);
    const answer = fresh.answers[task.id];
    if (sameQuestions(saved.choices, task.choices)) answer.choices = saved.choices;
    const wrong = Array.isArray(saved.wrong) ? [...saved.wrong] : [];
    if (saved.feedback && !saved.feedback.correct) wrong.push(saved.feedback.input);
    answer.wrong = [...new Set(wrong.filter(choice => task.choices.includes(choice) && !isCorrect(task, choice)))];
    answer.solved = saved.feedback?.correct === true;
    answer.hadError = errors.includes(task.id);
  }
  const order = [...completed, ...pending.filter(id => !completed.includes(id))];
  return { ...fresh, order, page: Math.min(completed.length, order.length - 1), finished: !pending.length || saved.review === true };
}
