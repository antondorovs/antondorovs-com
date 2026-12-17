import { useState } from 'react';

export function AnswerChoices({
  createChoices, lang, onAnswer, prepareAnswer, columns = false, wrong = [], correct, translate, copy,
}) {
  const [choices] = useState(createChoices);
  return (
    <div className={'english__options' + (columns ? ' english__options--words' : '')} lang={lang}>
      {choices.map(choice => {
        const missed = wrong.includes(choice);
        const status = choice === correct ? 'correct' : missed ? 'incorrect' : undefined;
        return (
          <button key={choice} type="button" data-choice={status} disabled={Boolean(correct) || missed}
            onPointerDown={prepareAnswer} onClick={() => onAnswer(choice, choices)}>
            <span>
              {choice}
              {translate && <small lang="ru">{translate(choice)}</small>}
              {status && <span className="visually-hidden-counter" lang={copy.lang}>. {copy[status]}</span>}
            </span>
          </button>
        );
      })}
    </div>
  );
}
