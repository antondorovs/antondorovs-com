import { grammarRules } from './grammarRules.js';
import { lessons } from './lessons.js';
import { grammarVariants } from './grammarVariants.js';

const labels = {
  'l1-practice': { ru: 'Формы слов и устойчивые выражения', en: 'Word forms and collocations' },
  'l3-practice': { ru: 'Части речи и устойчивые выражения', en: 'Parts of speech and fixed phrases' },
  'l4-practice': { ru: 'Вопросы, согласование и фразовые глаголы', en: 'Questions, agreement and phrasal verbs' },
  'l5-practice': { ru: 'Предлоги и согласование', en: 'Prepositions and agreement' },
  'l6-practice': { ru: 'Формы слов и глаголов', en: 'Word and verb forms' },
  'l7-practice': { ru: 'Привычки в прошлом и привыкание', en: 'Used to, be used to, get used to' },
  'l8-practice': { ru: 'Будущее время и планы', en: 'Future forms and plans' },
  'l9-practice': { ru: 'Инфинитив и предлоги', en: 'Infinitives and prepositions' },
  'l10-practice': { ru: 'Косвенная речь', en: 'Reported speech' },
  'l11-practice': { ru: 'Страдательный залог', en: 'Passive voice' },
  'l12-practice': { ru: 'Наречия степени', en: 'Adverbs of degree' },
  'l13-practice': { ru: 'Усиление с «так» и «такой»', en: 'So and such' },
  'l14-practice': { ru: 'Предлоги и формы после глаголов', en: 'Prepositions and verb complements' },
  'l15-practice': { ru: 'Выбор слова и формы', en: 'Word and form choice' },
  'l16-practice': { ru: 'Герундий и инфинитив', en: 'Gerunds and infinitives' },
  'l16-people': { ru: 'Прилагательные и формы слов', en: 'Adjectives and word forms' },
};

const perfectIds = new Set([
    'ferry-seats', 'bird-call', 'route-delay', 'map-before', 'missing-key',
    'kitchen-sink', 'first-stew', 'night-bus', 'manual', 'lost-cat',
]);
const pastIds = new Set([
    'packing-call', 'snow-window', 'airport-screen', 'wind-mail', 'ticket-machine',
    'map-trail', 'lift', 'balcony', 'queue', 'ferry-ramp',
]);

export const coreTopics = lessons.flatMap(lesson => {
  if (lesson.number === 2) {
    const tasks = lesson.series.flatMap(series => series.tasks);
    return [
      {
        id: 'present-perfect',
        title: { ru: 'Настоящее совершённое время', en: 'Present Perfect' },
        tasks: tasks.filter(task => perfectIds.has(task.id)),
        writing: lesson.writing,
      },
      {
        id: 'past-continuous',
        title: { ru: 'Прошедшее длительное и простое время', en: 'Past Continuous and Past Simple' },
        tasks: tasks.filter(task => pastIds.has(task.id)),
        writing: lesson.writing,
      },
      {
        id: 'compare-tenses',
        title: { ru: 'Выбор времени', en: 'Choosing the tense' },
        tasks: tasks.filter(task => !perfectIds.has(task.id) && !pastIds.has(task.id)),
        writing: lesson.writing,
      },
    ];
  }
  return lesson.series.map(series => ({ ...series, title: labels[series.id], writing: lesson.writing }));
});

export const topics = coreTopics.map(topic => ({
  ...topic,
  rule: grammarRules[topic.id],
  batchSize: topic.tasks.length,
  tasks: [...topic.tasks, ...grammarVariants(topic.id)],
}));
