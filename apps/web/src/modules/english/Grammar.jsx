import { useId, useState } from 'react';
import { isCorrect, solution } from './answers.js';
import { advance, newSeries, randomTopic, topicResult, tryGrammarChoice } from './practice.js';
import { Icon, Result } from './PracticeUI.jsx';
import { AnswerChoices } from './AnswerChoices.jsx';
import { shuffled } from './choices.js';
import { topics } from './data/topics.js';
import { translations } from './data/translations.js';

function Question({ task, copy, round, submit, next }) {
  const [translated, setTranslated] = useState(false);
  const translationId = useId();
  const [prompt, ...glosses] = translations[task.id];
  const translate = choice => glosses[task.choices.indexOf(choice)] ?? glosses[0] ?? prompt;
  const correct = round.feedback?.correct ? task.choices.find(choice => isCorrect(task, choice)) : undefined;

  return (
    <>
      <div className="english__prompt">
        <p className="english__sentence" lang="en">{task.prompt}</p>
        <button className="english__translate" type="button" aria-expanded={translated}
          aria-controls={translationId} aria-label={translated ? copy.hideTranslation : copy.translate}
          title={translated ? copy.hideTranslation : copy.translate}
          onClick={() => setTranslated(!translated)}>
          <span aria-hidden="true">A / Я</span>
        </button>
      </div>
      {task.cue && <p className="english__cue" lang="en">({task.cue})</p>}
      <p id={translationId} hidden={!translated} className="english__prompt-translation" lang="ru">{prompt}</p>
      <AnswerChoices lang="en" copy={copy} createChoices={() => round.choices ?? shuffled(task.choices)}
        wrong={round.wrong} correct={correct} translate={translated ? translate : undefined}
        onAnswer={submit} />
      {correct && (
        <>
          <div role="status" className="english__reason">
            <p className="english__sentence" lang="en">{solution(task)}</p>
            <p lang="ru">{task.reason}</p>
          </div>
          <button className="primary" onClick={next}>
            {round.pending.length > 1 ? copy.next : copy.showResults}
          </button>
        </>
      )}
    </>
  );
}

export function Grammar({ copy, round, update }) {
  const [showTopics, setShowTopics] = useState(false);
  const topicsId = useId();
  const topic = topics.find(item => item.id === round.seriesId);
  const task = topic.tasks.find(item => item.id === round.pending[0]);

  function start(selected) {
    setShowTopics(false);
    update({ round: newSeries({ ...selected, tasks: shuffled(selected.tasks) }) });
  }

  const result = topicResult(round, topic.tasks.length);
  return (
    <section className="english__panel english__grammar">
      <div className="english__topic">
        <h2>
          <button type="button" aria-expanded={showTopics} aria-controls={topicsId}
            onClick={() => setShowTopics(!showTopics)}>
            <span className="visually-hidden-counter">{copy.chooseTopic}: </span>
            {topic.title[copy.lang]}<Icon name="chevron" />
          </button>
        </h2>
        <ul id={topicsId} hidden={!showTopics} aria-label={copy.chooseTopic}>
          {topics.map(item => (
            <li key={item.id}>
              <button type="button" aria-current={item.id === topic.id ? 'true' : undefined}
                onClick={() => start(item)}>{item.title[copy.lang]}</button>
            </li>
          ))}
        </ul>
      </div>
      {task ? (
        <Question key={task.id + ':' + round.review} task={task} copy={copy} round={round}
          submit={(input, choices) => update({ round: tryGrammarChoice(round, task, input, choices) })}
          next={() => update({ round: advance(round, false) })} />
      ) : (
        <Result title={copy.topicResults} rows={[[copy.firstCorrect, result.correct], [copy.withErrors, result.incorrect]]}>
          <button className="primary" onClick={() => start(randomTopic(topics, topic.id))}>{copy.randomTopic}</button>
          <button onClick={() => start(topic)}>{copy.repeatTopic}</button>
          <button aria-expanded={showTopics} aria-controls={topicsId}
            onClick={() => setShowTopics(!showTopics)}>{copy.chooseTopic}</button>
        </Result>
      )}
    </section>
  );
}
