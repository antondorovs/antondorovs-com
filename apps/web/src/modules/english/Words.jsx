import { useEffect, useRef, useState } from 'react';
import { Icon } from './PracticeUI.jsx';
import { ratingLevels } from './daily.js';
import { vocabulary } from './data/lessons.js';
import { ipa } from './data/pronunciation.js';
import { meanings } from './data/meanings.js';
import { AnswerChoices } from './AnswerChoices.jsx';
import { wordChoices } from './choices.js';

function WordCard({ card, direction, deck, update, copy, onRate }) {
  const clip = useRef(null);
  const [audioError, setAudioError] = useState(false);
  const toEnglish = direction === 'ru-en';
  const answer = toEnglish ? card.term : card.translation;
  const targetLang = toEnglish ? 'en' : 'ru';

  useEffect(() => {
    const player = clip.current;
    return () => {
      player?.pause();
      window.speechSynthesis?.cancel();
    };
  }, []);

  function pronounce() {
    setAudioError(false);
    clip.current?.pause();
    const speech = window.speechSynthesis;
    speech?.cancel();

    function speak() {
      if (!speech || !window.SpeechSynthesisUtterance) {
        setAudioError(true);
        return;
      }
      const utterance = new SpeechSynthesisUtterance(card.term);
      utterance.lang = 'en-US';
      utterance.rate = .9;
      const localVoice = speech.getVoices().find(voice => voice.localService && voice.lang === 'en-US');
      if (localVoice) utterance.voice = localVoice;
      utterance.onerror = event => {
        if (event.error !== 'canceled' && event.error !== 'interrupted') setAudioError(true);
      };
      speech.speak(utterance);
    }

    const player = clip.current;
    player.currentTime = 0;
    player.play().catch(error => {
      if (clip.current === player && error.name !== 'AbortError') speak();
    });
  }

  const playback = (
    <button className="english__speak" type="button" aria-label={copy.pronounce}
      title={copy.pronounce} onClick={pronounce}><Icon name="sound" /></button>
  );
  const transcription = card.ipa || ipa[card.id];
  const meaning = card.meaning || meanings[card.id];

  return (
    <>
      <audio ref={clip} src={card.audio ?? (import.meta.env.BASE_URL + 'english-audio/' + card.id + '.wav')}
        preload="none" />
      <div className="english__word">
        <div className="english__term">
          <h2 lang={toEnglish ? 'ru' : 'en'}>{toEnglish ? card.translation : card.term}</h2>
          {!toEnglish && playback}
        </div>
      </div>
      <div className="english__word-answer english__reserved" role="status" aria-hidden={!deck.revealed} inert={!deck.revealed}>
        {transcription && <p className="english__muted" lang="en">/{transcription}/</p>}
        <div className="english__term">
          <p className="english__translation" lang={targetLang}>{answer}</p>
          {toEnglish && playback}
        </div>
        {meaning && <p className="english__definition" lang="en">{meaning}</p>}
        {card.example && <p className="english__example" lang="en">{card.example}</p>}
      </div>
      <AnswerChoices columns lang={targetLang} copy={copy}
        createChoices={() => deck.choices ?? wordChoices(card, direction)}
        wrong={deck.wrong} correct={deck.revealed ? answer : undefined}
        onAnswer={(choice, choices) => {
          if (deck.revealed || deck.wrong.includes(choice)) return;
          if (choice !== answer) {
            update({ deck: { ...deck, choices, wrong: [...deck.wrong, choice] } });
            return;
          }
          update({ deck: { ...deck, choices, draft: choice, revealed: true } });
          pronounce();
        }} />
      <div className="english__rating english__reserved" role="group" aria-label={copy.rate}
        aria-hidden={!deck.revealed} inert={!deck.revealed}>
        {ratingLevels.map(level => (
          <button key={level} data-rating={level.toLowerCase()} lang="en"
            onClick={() => {
              clip.current?.pause();
              window.speechSynthesis?.cancel();
              setAudioError(false);
              onRate(level);
            }}>{level}</button>
        ))}
      </div>
      {deck.revealed && card.image && <img className="english__word-image" src={card.image} alt="" />}
      {audioError && <p className="english__muted" role="status">{copy.audioUnavailable}</p>}
    </>
  );
}

export function Words({ copy, deck, update, onRate }) {
  const current = deck.pending[0];
  const card = vocabulary.find(item => item.id === current.id);
  return (
    <section className="english__panel">
      <WordCard key={current.id + ':' + current.direction} card={card} direction={current.direction}
        deck={deck} update={update} copy={copy} onRate={onRate} />
    </section>
  );
}
