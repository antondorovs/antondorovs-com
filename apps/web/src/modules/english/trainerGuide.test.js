import assert from 'node:assert/strict';
import test from 'node:test';
import { getTrainerCopy } from './copy.js';
import { wordGoals } from './daily.js';
import { topics } from './data/topics.js';
import { trainerGuide } from '../languages/trainerGuide.js';
import { coursePreferences, courseUpdates, voiceOptions } from '../languages/languagePreferences.js';
import { grammarTitle } from '../languages/grammarTitles.js';

test('help follows the interface language and shows the actual size, goals and ratings', () => {
  const titles = new Set();
  for (const locale of ['en', 'ru', 'fr', 'sr', 'es', 'de', 'zh']) {
    const copy = getTrainerCopy(locale);
    const guide = trainerGuide(copy, 3358);
    titles.add(guide.words);
    assert.ok(guide.size.includes(new Intl.NumberFormat(copy.lang, { useGrouping: 'always' }).format(3358)));
    for (const goal of wordGoals) assert.ok(guide.options.includes(String(goal)));
    assert.deepEqual(Object.keys(guide.ratings), Object.keys(copy.ratings));
    assert.equal(new Set(Object.values(guide.ratings)).size, 4);
    assert.ok(Object.values(guide.ratings).every(text => text.trim()));
    assert.ok(guide.retry.includes(copy.ratings.Again) && guide.retry.includes(copy.ratings.Hard));
    assert.ok(guide.ratingPrompt && guide.schedule && guide.voice);
    assert.doesNotMatch(guide.intro, /90/);
    assert.ok(guide.intro && guide.adaptive && guide.repetition && guide.how);
    assert.equal(guide.instructions.length, 5);
    assert.ok(guide.grammar && guide.settings && guide.signIn && copy.rule);
    assert.ok(copy.practiceMore && copy.sessionResults && copy.extraResults);
    assert.ok(copy.dailyTitle && copy.goalWords(30).includes('30') && copy.practiceStart);
    assert.equal(copy.infoHint.split('{0}').length, 2);
    for (const line of [copy.infoHint, copy.dailyComplete(30), copy.extraComplete(13), copy.returnTomorrow]) {
      assert.doesNotMatch(line, /[.。]$/);
    }
    assert.equal(copy.info, copy.info.toLocaleLowerCase(copy.lang));
    assert.match(guide.rollover, /полночь|midnight|minuit|поноћ|medianoche|Mitternacht|午夜/);
    assert.doesNotMatch(guide.rollover, /минут|minut|minüt|分钟/i);
    assert.ok(copy.returnTomorrow);
    assert.ok(copy.dailyComplete(50).includes('50') && copy.extraComplete(10).includes('10'));
    assert.doesNotMatch(JSON.stringify(guide), /undefined|[—–]/);
  }
  assert.equal(titles.size, 7);
  const ru = trainerGuide(getTrainerCopy('ru'), 3939);
  assert.equal(ru.words, 'Тренажёр слов');
  assert.equal(ru.how, 'Как заниматься?');
  assert.equal(ru.instructions[1], 'Прочитайте предложение и попробуйте вставить пропущенное слово. Рядом с предложением можно открыть перевод.');
  assert.match(ru.instructions[2], /^Если ошиблись, попробуйте ещё раз/);
  assert.doesNotMatch(ru.instructions.join(' '), /значок|вариант|динамик/i);
  assert.match(ru.voice, /Комбо/);
  assert.match(ru.schedule, /один удачный ответ не отменит прошлых трудностей/);
  assert.match(ru.size, /^3\s939 слов и выражений$/);
  assert.match(trainerGuide(getTrainerCopy('en')).signIn, /^Sign in\b/);
  assert.equal(ru.signIn, 'Войдите в аккаунт, чтобы сохранить историю оценок и продолжать занятия на разных устройствах.');
  assert.equal(trainerGuide(getTrainerCopy('ru'), 165).size, '165 слов и выражений');
});

test('word session captions follow the trainer language, including its English fallback', () => {
  for (const language of ['en', 'ru', 'fr', 'sr', 'es', 'de', 'zh', 'it']) {
    const { info, session, lang } = getTrainerCopy(language);
    for (const label of [info, session]) {
      assert.ok(label.trim());
      assert.equal(label, label.toLocaleLowerCase(lang));
    }
  }
  assert.equal(getTrainerCopy('ru').info, 'инфо');
  assert.equal(getTrainerCopy('it').info, 'info');
  assert.equal(getTrainerCopy('it').session, 'session');
});

test('Serbian interface, ratings, counters, guide and statistics use Cyrillic', () => {
  const copy = getTrainerCopy('sr');
  const { lang, ...labels } = copy;
  assert.equal(lang, 'sr-Cyrl');
  const check = value => {
    if (typeof value === 'function') return check(value(1, 10));
    if (typeof value === 'string') return assert.doesNotMatch(value, /\p{Script=Latin}/u);
    if (value && typeof value === 'object') Object.values(value).forEach(check);
  };
  check(labels);
  check(trainerGuide(copy, 3354));
});

test('voice selection overrides legacy autoplay for a single course and preserves the manual voice', () => {
  assert.deepEqual(voiceOptions, ['combo', 'male', 'female', 'off']);
  const profile = { autoplayWords: false, languageSettings: { en: { voiceMode: 'female' } } };
  assert.equal(coursePreferences(profile, 'en').autoplay, false);
  assert.deepEqual(courseUpdates(profile, { en: { voice: 'off' } }), []);
  assert.deepEqual(courseUpdates(profile, { en: { voice: 'female' }, sr: { voice: 'male' } }), [
    { language: 'en', autoplay: true },
    { language: 'sr', autoplay: true, voiceMode: 'male' },
  ]);
  profile.languageSettings.en.autoplay = true;
  assert.equal(coursePreferences(profile, 'en').autoplay, true);
  assert.equal(coursePreferences(profile, 'sr').autoplay, false);
  assert.deepEqual(courseUpdates(profile, { en: { voice: 'off', dailyWordGoal: 50 } }),
    [{ language: 'en', autoplay: false, dailyWordGoal: 50 }]);
  const guest = { languageSettings: { en: { voiceMode: 'female', autoplay: false } } };
  assert.deepEqual(coursePreferences(guest, 'en'), { goal: 30, voiceMode: 'female', autoplay: false });
  assert.equal(coursePreferences({ dailyWordGoal: 20 }, 'en').goal, 20);
  assert.equal(coursePreferences(guest, 'fr').autoplay, true);
  assert.deepEqual(courseUpdates(guest, { en: { dailyWordGoal: 10 } }), [{ language: 'en', dailyWordGoal: 10 }]);
});

test('each grammar topic has a Russian explanation and its own bilingual title', async () => {
  for (const course of ['en', 'fr', 'sr', 'es', 'de', 'zh']) {
    const bank = course === 'en' ? topics : (await import('../languages/grammar/' + course + '.js')).default;
    for (const topic of bank) {
      const id = course + '/' + topic.id;
      assert.ok(topic.rule.length >= (course === 'en' ? 3 : 2), id);
      assert.equal(new Set(topic.rule.map(section => section.heading)).size, topic.rule.length, id);
      for (const { heading, explanation, example, translation } of topic.rule) {
        for (const text of [heading, explanation, translation]) assert.match(text, /[а-яё]/i, id);
        assert.equal(example.length, 3, id);
        assert.ok(example[1].trim(), id);
        assert.doesNotMatch(example.join(''), /[а-яё]|___/i, id);
        assert.doesNotMatch([heading, explanation, translation].join(' '), /[—–]/, id);
      }
      assert.ok(grammarTitle(topic, course).endsWith(' - ' + topic.title.ru), course + '/' + topic.id);
    }
  }
});
