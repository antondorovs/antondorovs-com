import { useId, useState } from 'react';
import { DropdownChoices } from '../../shared/ui/Dropdown.jsx';
import { GrammarHelp, GrammarRule } from '../languages/TrainerHelp.jsx';
import { grammarTranslation } from '../languages/grammar/translation.js';
import { grammarTitle } from '../languages/grammarTitles.js';
import { voiceForCard } from '../languages/languagePreferences.js';
import { useGrammarAudioPreload, useVocabularyAudio } from '../languages/useVocabularyAudio.js';
import { vocabularySpeechLocales } from '../languages/vocabularySpeech.js';
import { isCorrect, solution } from './answers.js';
import { randomTopic } from './practice.js';
import { grammarScore, startTopic } from './grammarPractice.js';
import { Icon, Result, SoundButton } from './PracticeUI.jsx';
import { AnswerChoices } from './AnswerChoices.jsx';

const shortCounters = {
  en: ['Question', 'Answered'], ru: ['Вопрос', 'Ответов'], fr: ['Question', 'Réponses'],
  'sr-Latn': ['Pitanje', 'Odgovori'], es: ['Pregunta', 'Respuestas'], de: ['Frage', 'Antworten'], zh: ['题目', '已答'],
};

function Question({ task, copy, answer, submit, lang, translations, courseId, topic, voice, autoplay, prepareGrammarAudio }) {
  const [translated, setTranslated] = useState(false);
  const translationId = useId();
  const { prompt, translate } = grammarTranslation(courseId, topic.id, task, translations);
  const audio = useVocabularyAudio({
    grammarTask: task, language: courseId, lang: vocabularySpeechLocales[courseId], voice, id: topic.id + ':' + task.id,
    prepareGrammarAudio, autoplay,
  });

  function choose(choice) {
    submit(choice);
    if (autoplay && !answer.solved && isCorrect(task, choice)) void audio.play('answer');
  }

  return (
    <>
      <div className="english__prompt">
        <p className="english__sentence" lang={lang}>{task.prompt}</p>
        <div className="english__prompt-controls">
          <SoundButton lang={copy.lang} label={copy.playExample} busy={audio.audioLoading}
            onPrepare={audio.prepareAnswer} onPlay={() => audio.play(answer.solved ? 'answer' : 'prompt')} />
          <button className="english__translate" type="button" aria-expanded={translated}
            aria-controls={translationId} aria-label={translated ? copy.hideTranslation : copy.translate}
            title={translated ? copy.hideTranslation : copy.translate}
            onClick={() => setTranslated(!translated)}>
            <Icon name="translate" />
          </button>
          <GrammarRule label={copy.rule} title={grammarTitle(topic, courseId)} sections={topic.rule} lang={lang} />
          <GrammarHelp copy={copy} />
        </div>
      </div>
      {task.cue && <p className="english__cue" lang={lang}>({task.cue})</p>}
      <p id={translationId} hidden={!translated} className="english__prompt-translation" lang="ru">{prompt}</p>
      <AnswerChoices lang={lang} copy={copy} createChoices={() => answer.choices}
        wrong={answer.wrong} correct={answer.solved ? task.answers[0] : undefined}
        translate={translated ? translate : undefined} prepareAnswer={audio.prepareAnswer} onAnswer={choose} />
      {audio.audioError && <p className="english__muted" role="status">{copy.audioUnavailable}</p>}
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

export function Grammar({ copy, round, update, submit, topics, translations, onStart, lang = 'en', courseId = 'en', voiceMode, autoplay }) {
  const topic = topics.find(item => item.id === round.seriesId);
  const tasks = round.order.map(id => topic.tasks.find(task => task.id === id));
  const task = tasks[round.page];
  const nextTask = tasks[round.page + 1];
  const voice = voiceForCard(courseId, voiceMode, round.page);
  const prepareGrammarAudio = useGrammarAudioPreload({
    language: courseId, topicId: topic.id, task: !round.finished && task, voice, solved: round.answers[task.id].solved, autoplay,
    nextTask: !round.finished && nextTask, nextVoice: voiceForCard(courseId, voiceMode, round.page + 1),
    nextSolved: nextTask && round.answers[nextTask.id].solved,
  });
  const score = grammarScore(round);
  const [question, answered] = shortCounters[copy.lang] ?? shortCounters.en;
  const move = page => update({ round: { ...round, page } });

  function start(selected) {
    if (onStart) onStart(selected);
    else update({ round: startTopic(selected) });
  }

  return (
    <>
      <section className="english__panel english__grammar">
        <div className="english__topic">
          <DropdownChoices label={copy.chooseTopic} value={topic.id}
            options={topics.map(item => ({ id: item.id, label: grammarTitle(item, courseId) }))}
            onChange={id => {
              if (id !== topic.id) start(topics.find(item => item.id === id));
            }} />
        </div>
        {round.finished ? (
          <>
            <Result title={copy.topicResults} help={<GrammarHelp copy={copy} />}
              rows={[[copy.firstCorrect, score.firstTry], [copy.withErrors, score.mistakes]]}>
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
              <p className="english__progress-row" aria-live="polite">
                <span className="english__muted">
                  <span className="english__counter-full">{copy.questionNumber(round.page + 1, tasks.length)}</span>
                  <span className="english__counter-short">{question} {round.page + 1}/{tasks.length}</span>
                </span>
                <span className="english__muted">
                  <span className="english__counter-full">{copy.answeredCount(score.answered, tasks.length)}</span>
                  <span className="english__counter-short">{answered} {score.answered}/{tasks.length}</span>
                </span>
              </p>
              <button type="button" aria-label={copy.nextQuestion} title={copy.nextQuestion}
                disabled={round.page === tasks.length - 1} onClick={() => move(round.page + 1)}><Icon name="forward" /></button>
            </nav>
            <Question key={topic.id + ':' + task.id} task={task} copy={copy} answer={round.answers[task.id]} lang={lang} translations={translations}
              courseId={courseId} topic={topic} voice={voice} autoplay={autoplay} prepareGrammarAudio={prepareGrammarAudio}
              submit={choice => submit(task, choice)} />
          </>
        )}
      </section>
      {!round.finished && score.answered === tasks.length && (
        <button className="english__finish" type="button"
          onClick={() => update({ round: { ...round, finished: true } })}>{copy.showResults}</button>
      )}
    </>
  );
}
