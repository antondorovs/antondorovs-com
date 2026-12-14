export function grammarTopic(id, title, rule, exercises) {
  return {
    id, title: { ru: title }, rule,
    tasks: exercises.map(([prompt, translation, answer, distractors, reason], index) => ({
      id: id + '-' + (index + 1),
      prompt, translation, reason,
      answers: [answer],
      choices: [answer, ...distractors.split(' | ')],
    })),
  };
}
