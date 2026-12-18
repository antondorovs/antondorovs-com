import { cards } from './lesson2Cards.js';
import { series, writing } from './lesson2Grammar.js';
import { earlyLessons } from './earlyLessons.js';
import { middleLessons } from './middleLessons.js';
import { laterLessons } from './laterLessons.js';

export const lessons = [
  ...earlyLessons,
  {
    id: 'lesson-2',
    number: 2,
    topic: 'Present Perfect & Past Continuous',
    cards,
    series,
    writing,
  },
  ...middleLessons,
  ...laterLessons,
].sort((a, b) => a.number - b.number);

export const lessonCards = lessons.flatMap(lesson => lesson.cards);
export const taskCount = lessons.flatMap(lesson => lesson.series).reduce((sum, set) => sum + set.tasks.length, 0);
