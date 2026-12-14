export function rows(source) {
  return source.trim().split('\n').map(line => line.trim().split('|'));
}

export function exercise(prompt, translation, answer, alternatives, reason, cue) {
  const choices = [...new Set([answer, ...alternatives])].slice(0, 4);
  return { prompt, translation, answers: [answer], choices, reason, ...(cue && { cue }) };
}

export function expandTopics(topics, variants) {
  return topics.map(topic => ({
    ...topic,
    batchSize: 10,
    previousBatchSize: topic.tasks.length,
    tasks: [
      ...topic.tasks,
      ...variants[topic.id].map((task, index) => ({
        ...task, id: topic.id + '-extra-' + (index + 1),
      })),
    ],
  }));
}
