import { useId, useState } from 'react';
import { solution } from './answers.js';
import { randomTopic } from './practice.js';
import { grammarScore, startTopic } from './grammarPractice.js';
import { Icon, Result } from './PracticeUI.jsx';
import { AnswerChoices } from './AnswerChoices.jsx';

function Question({ task, copy, answer, submit, lang, translations }) {
  const [translated, setTranslated] = useState(false);
  const translationId = useId();
  const [prompt, ...glosses] = translations?.[task.id] ?? [task.translation];
  const translate = choice => glosses[task.choices.indexOf(choice)] ?? glosses[0] ?? prompt;

  return (
    <>
      <div className="english__prompt">
        <p className="english__sentence" lang={lang}>{task.prompt}</p>
        <button className="english__translate" type="button" aria-expanded={translated}
          aria-controls={translationId} aria-label={translated ? copy.hideTranslation : copy.translate}
          title={translated ? copy.hideTranslation : copy.translate}
          onClick={() => setTranslated(!translated)}>
          <span aria-hidden="true">A / Я</span>
        </button>
      </div>
      {task.cue && <p className="english__cue" lang={lang}>({task.cue})</p>}
      <p id={translationId} hidden={!translated} className="english__prompt-translation" lang="ru">{prompt}</p>
      <AnswerChoices lang={lang} copy={copy} createChoices={() => answer.choices}
        wrong={answer.wrong} correct={answer.solved ? task.answers[0] : undefined}
        translate={translated && glosses.length ? translate : undefined} onAnswer={submit} />
      <div role="status" className="english__reason english__reserved" aria-hidden={!answer.solved}>
        <p className="english__sentence" lang={lang}>{solution(task)}</p>
        <p lang="ru">{task.reason}</p>
      </div>
    </>
  );
}

function TopicReview({ copy, tasks, answers, lang }) {
  return (
    <details className="english__review">
      <summary>{copy.reviewQuestions}</summary>
      <ol>
        {tasks.map(task => {
          const answer = answers[task.id];
          const mistakes = answer.wrong.length > 0 || answer.hadError;
          return (
            <li key={task.id}>
              <strong data-result={mistakes ? 'mistake' : 'correct'}>
                {mistakes ? copy.withErrors : copy.firstCorrect}
              </strong>
              <p lang={lang}>{task.prompt}</p>
              {answer.wrong.length > 0 && (
                <p>{copy.wrongChoices} <span lang={lang}>{answer.wrong.join(' · ')}</span></p>
              )}
              {answer.hadError && !answer.wrong.length && <p className="english__muted">{copy.olderAttempt}</p>}
              <p>{copy.correctAnswer} <strong lang={lang}>{solution(task)}</strong></p>
              <p className="english__muted" lang="ru">{task.reason}</p>
            </li>
          );
        })}
      </ol>
    </details>
  );
}

export function Grammar({ copy, round, update, submit, topics, translations, onStart, lang = 'en' }) {
  const [showTopics, setShowTopics] = useState(false);
  const topicsId = useId();
  const topic = topics.find(item => item.id === round.seriesId);
  const tasks = round.order.map(id => topic.tasks.find(task => task.id === id));
  const task = tasks[round.page];
  const score = grammarScore(round);
  const move = page => update({ round: { ...round, page } });

  function start(selected) {
    setShowTopics(false);
    if (onStart) onStart(selected);
    else update({ round: startTopic(selected) });
  }

  return (
    <>
      <section className="english__panel english__grammar">
        <div className="english__topic">
          <h2>
            <button type="button" aria-expanded={showTopics} aria-controls={topicsId}
              onClick={() => setShowTopics(!showTopics)}>
              <span className="visually-hidden-counter">{copy.chooseTopic}: </span>
              {topic.title[copy.lang]}<Icon name="chevron" />
            </button>
          </h2>
          <ul className="site-scrollbar" id={topicsId} hidden={!showTopics} aria-label={copy.chooseTopic}>
            {topics.map(item => (
              <li key={item.id}>
                <button type="button" aria-current={item.id === topic.id ? 'true' : undefined}
                  onClick={() => start(item)}>{item.title[copy.lang]}</button>
              </li>
            ))}
          </ul>
        </div>
        {topic.rule && (
          <details className="english__review language-course__rule">
            <summary>Правило</summary>
            <p>{topic.rule}</p>
          </details>
        )}
        {round.finished ? (
          <>
            <Result title={copy.topicResults} rows={[[copy.firstCorrect, score.firstTry], [copy.withErrors, score.mistakes]]}>
              <button type="button" onClick={() => start(topic)}>{onStart ? copy.nextGrammarSet : copy.repeatTopic}</button>
              <button type="button" onClick={() => start(randomTopic(topics, topic.id))}>{copy.randomTopic}</button>
            </Result>
            <TopicReview copy={copy} tasks={tasks} answers={round.answers} lang={lang} />
          </>
        ) : (
          <>
            <nav className="english__question-nav" aria-label={copy.questionNav}>
              <button type="button" aria-label={copy.previousQuestion} title={copy.previousQuestion}
                disabled={round.page === 0} onClick={() => move(round.page - 1)}><Icon name="back" /></button>
              <p aria-live="polite">
                <strong>{copy.questionNumber(round.page + 1, tasks.length)}</strong>
                <span>{copy.answeredCount(score.answered, tasks.length)}</span>
              </p>
              <button type="button" aria-label={copy.nextQuestion} title={copy.nextQuestion}
                disabled={round.page === tasks.length - 1} onClick={() => move(round.page + 1)}><Icon name="forward" /></button>
            </nav>
            <Question key={task.id} task={task} copy={copy} answer={round.answers[task.id]} lang={lang} translations={translations}
              submit={choice => submit(task, choice)} />
          </>
        )}
      </section>
      {!round.finished && score.answered === tasks.length && (
        <button className="primary english__finish" type="button"
          onClick={() => update({ round: { ...round, finished: true } })}>{copy.showResults}</button>
      )}
    </>
  );
}
