const ru = {
  lang: 'ru',
  heading: 'Английский', words: 'Повторить слова', grammar: 'Грамматика', stats: 'Статистика',
  today: 'За сегодня', pronounce: 'Прослушать слово', audioUnavailable: 'Озвучка недоступна в этом браузере.',
  translate: 'Перевести', hideTranslation: 'Скрыть перевод', rate: 'Оцени сложность',
  chooseTopic: 'Выбрать тему', randomTopic: 'Случайная тема', repeatTopic: 'Повторить тему',
  topicResults: 'Итоги темы', showResults: 'Посмотреть результат', firstCorrect: 'Верно с первой попытки',
  withErrors: 'С ошибками', correct: 'Верно', incorrect: 'Есть ошибка', next: 'Дальше',
  countByLastRating: 'Каждое слово учитывается один раз по последней оценке за день.',
  vocabulary: 'Словарный запас', learnedTotal: 'Освоено всего', learnedToday: 'Из них сегодня',
  learnedDefinition: 'Слово считается освоенным после Good или Easy в обоих направлениях.',
  week: 'Словарный запас за 7 дней',
  unsaved: 'Браузер не сохраняет прогресс. Он доступен только до закрытия раздела.',
  syncUnavailable: 'Синхронизация пока недоступна. Оценки сохранены в этом браузере.',
};

const en = {
  lang: 'en',
  heading: 'English', words: 'Review words', grammar: 'Grammar', stats: 'Progress',
  today: 'Today', pronounce: 'Play pronunciation', audioUnavailable: 'Audio is unavailable in this browser.',
  translate: 'Translate', hideTranslation: 'Hide translation', rate: 'Rate the difficulty',
  chooseTopic: 'Choose a topic', randomTopic: 'Random topic', repeatTopic: 'Repeat this topic',
  topicResults: 'Topic results', showResults: 'See results', firstCorrect: 'Correct on the first try',
  withErrors: 'With mistakes', correct: 'Correct', incorrect: 'Not quite', next: 'Next',
  countByLastRating: 'Each word counts once, using its last rating today.',
  vocabulary: 'Vocabulary', learnedTotal: 'Words learned', learnedToday: 'New today',
  learnedDefinition: 'A word counts as learned after Good or Easy in both directions.',
  week: 'Vocabulary over 7 days',
  unsaved: 'Browser storage is unavailable. Progress will be lost when you leave this section.',
  syncUnavailable: 'Sync is unavailable. Your ratings are saved in this browser.',
};

export const getEnglishCopy = language => language === 'ru' ? ru : en;
