import assert from 'node:assert/strict';
import test from 'node:test';
import french from '../languages/grammar/fr.js';
import serbian from '../languages/grammar/sr.js';
import { grammarTitle } from '../languages/grammarTitles.js';
import { isCorrect, solution } from './answers.js';
import { answerQuestion, grammarScore, nextGrammarSet, restoreTopic, startTopic } from './grammarPractice.js';

for (const [language, topics] of Object.entries({ french, serbian })) {
  test(`${language} provides ten sets of ten distinct exercises for every topic`, () => {
    assert.equal(topics.length, 10);
    for (const topic of topics) {
      assert.equal(topic.tasks.length, 100, topic.id);
      assert.equal(new Set(topic.tasks.map(task => [task.prompt, task.cue].join(' '))).size, 100, topic.id);
      for (const task of topic.tasks) {
        assert.equal(task.prompt.match(/___/g)?.length, 1, task.id);
        assert.ok(!/[А-Яа-яЁёЉЊЂЋЏљњђћџ]/.test(task.prompt), task.id);
        assert.ok(task.translation && task.reason, task.id);
        assert.ok(task.choices.length >= 3, task.id);
        assert.equal(task.choices.filter(option => isCorrect(task, option)).length, 1, task.id);
        assert.ok(isCorrect(task, solution(task)), task.id);
      }
      let session = { round: startTopic(topic), history: {} };
      const questions = new Set();
      for (let batch = 0; batch < 10; batch++) {
        assert.equal(session.round.order.length, 10, topic.id);
        for (const id of session.round.order) {
          assert.ok(!questions.has(id), id);
          questions.add(id);
        }
        const saved = JSON.parse(JSON.stringify(session));
        assert.deepEqual(restoreTopic(topic, saved.round), session.round);
        session = nextGrammarSet(saved, topic);
      }
      assert.equal(questions.size, 100, topic.id);
      assert.equal(session.seen[topic.id], undefined);
    }
  });

  test(`${language} upgrades a stored five-question set without discarding answers`, () => {
    const topic = topics[0];
    let old = startTopic({ id: topic.id, tasks: topic.tasks.slice(0, 5) });
    for (let index = 0; index < old.order.length; index++) {
      old = { ...old, page: index };
      const task = topic.tasks.find(candidate => candidate.id === old.order[index]);
      if (index === 0) {
        const wrong = task.choices.find(choice => !isCorrect(task, choice));
        old = answerQuestion(old, task, wrong);
      }
      old = answerQuestion(old, task, task.answers[0]);
    }
    const restored = restoreTopic(topic, { ...old, finished: true });
    assert.deepEqual(restored.order.slice(0, 5), old.order);
    assert.equal(restored.order.length, 10);
    assert.equal(restored.page, 5);
    assert.equal(restored.finished, false);
    assert.deepEqual(grammarScore(restored), { answered: 5, mistakes: 1, firstTry: 4 });
    assert.deepEqual(restoreTopic(topic, restored), restored);
  });
}

test('grammar uses course-language titles followed by the Russian title', () => {
  assert.equal(grammarTitle(french[0], 'fr'), 'Articles et genre — Артикли и род');
  assert.equal(grammarTitle(serbian[0], 'sr'), 'Prezent i glagol biti — Настоящее время и глагол «быть»');
  assert.equal(grammarTitle({ id: 'pronouns', title: { ru: 'Местоимения' } }, 'es'),
    'Pronombres de complemento y gustar — Местоимения');
});
