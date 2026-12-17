import { useVocabularyAudio } from '../languages/useVocabularyAudio.js';
import { voiceForCard } from '../languages/languagePreferences.js';
import { SoundButton } from './PracticeUI.jsx';
import { ratingLevels } from './daily.js';
import { vocabulary } from './data/lessons.js';
import { ipa } from './data/pronunciation.js';
import { meanings } from './data/meanings.js';
import { AnswerChoices } from './AnswerChoices.jsx';
import { wordChoices } from './choices.js';

function WordCard({ card, direction, deck, update, copy, onRate, autoplay, voice, nextVoice }) {
  const toEnglish = direction === 'ru-en';
  const answer = toEnglish ? card.term : card.translation;
  const targetLang = toEnglish ? 'en' : 'ru';
  const transcription = card.ipa || ipa[card.id];
  const meaning = card.meaning || meanings[card.id];
  const speech = useVocabularyAudio({
    audio: card.audio ?? (import.meta.env.BASE_URL + 'english-audio/' + card.id + '.wav'),
    id: card.id, term: card.term, definition: meaning, example: card.example, lang: 'en-US', language: 'en', autoplay, voice,
    nextId: deck.pending[1]?.id, nextVoice,
  });

  const playback = <SoundButton lang={copy.lang} label={copy.pronounce} {...speech.speaker('word')} />;
  return (
    <>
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
        {meaning && <p className="english__definition" lang="en">
          {meaning}{' '}<SoundButton lang={copy.lang} label={copy.playDefinition} {...speech.speaker('definition')} />
        </p>}
        {card.example && <p className="english__example" lang="en">
          {card.example}{' '}<SoundButton lang={copy.lang} label={copy.playExample} {...speech.speaker('example')} />
        </p>}
      </div>
      <AnswerChoices columns lang={targetLang} copy={copy} prepareAnswer={speech.prepareAnswer}
        createChoices={() => deck.choices ?? wordChoices(card, direction)}
        wrong={deck.wrong} correct={deck.revealed ? answer : undefined}
        onAnswer={(choice, choices) => {
          if (deck.revealed || deck.wrong.includes(choice)) return;
          if (choice !== answer) {
            update({ deck: { ...deck, choices, wrong: [...deck.wrong, choice] } });
            return;
          }
          update({ deck: { ...deck, choices, draft: choice, revealed: true } });
          if (autoplay) void speech.play('all');
        }} />
      <div className="english__rating english__reserved" role="group" aria-label={copy.rate}
        aria-hidden={!deck.revealed} inert={!deck.revealed}>
        {ratingLevels.map(level => (
          <button key={level} data-rating={level.toLowerCase()}
            onClick={() => {
              speech.stop();
              onRate(level);
            }}>{copy.ratings[level]}</button>
        ))}
      </div>
      {deck.revealed && card.image && <img className="english__word-image" src={card.image} alt="" />}
      {speech.audioError && <p className="english__muted" role="status">{copy.audioUnavailable}</p>}
    </>
  );
}

export function Words({ copy, deck, update, onRate, autoplay, voiceMode }) {
  const current = deck.pending[0];
  const card = vocabulary.find(item => item.id === current.id);
  return (
    <section className="english__panel">
      <WordCard key={deck.goal + ':' + deck.turn + ':' + current.id + ':' + current.direction}
        card={card} direction={current.direction} deck={deck} update={update} copy={copy}
        onRate={onRate} autoplay={autoplay} voice={voiceForCard('en', voiceMode, deck.turn)}
        nextVoice={voiceForCard('en', voiceMode, deck.turn + 1)} />
    </section>
  );
}
