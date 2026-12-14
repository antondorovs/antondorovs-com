import { isCorrect } from './answers.js';
import { shuffled } from '../../shared/shuffled.js';
import { daysAfter } from './daily.js';

export function startTopic(topic) {
  return {
    version: 2,
    seriesId: topic.id,
    order: shuffled(topic.tasks.map(task => task.id)),
    page: 0,
    finished: false,
    answers: Object.fromEntries(topic.tasks.map(task => [
      task.id, { choices: shuffled(task.choices), wrong: [], solved: false, hadError: false },
    ])),
  };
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
  const fresh = startTopic(topic);
  if (saved?.seriesId !== topic.id) return fresh;

  if (saved.version === 2 && sameQuestions(saved.order, fresh.order)) {
    for (const task of topic.tasks) {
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
      order: saved.order,
      page: Number.isInteger(saved.page) && saved.page >= 0 && saved.page < saved.order.length ? saved.page : 0,
      finished: saved.finished === true && grammarScore(fresh).answered === saved.order.length,
    };
  }

  // Earlier versions saved only the remaining questions and their current answer.
  const pending = saved.pending;
  if (!Array.isArray(pending) || pending.some(id => !fresh.order.includes(id))
    || new Set(pending).size !== pending.length) return fresh;
  const completed = topic.tasks.map(task => task.id).filter(id => saved.review || !pending.includes(id));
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
