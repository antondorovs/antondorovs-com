import { useVocabularyAudio } from '../languages/useVocabularyAudio.js';
import { voiceForCard } from '../languages/languagePreferences.js';
import { SoundButton } from './PracticeUI.jsx';
import { ratingLevels } from './daily.js';
import { cardForDay } from './data/vocabulary.js';
import parts from './data/partsOfSpeech.json';
import { partOfSpeechLabel } from '../languages/partOfSpeech.js';
import { StudyTerm } from '../languages/StudyTerm.jsx';
import { AnswerChoices } from './AnswerChoices.jsx';

function WordCard({ card, direction, deck, update, copy, onRate, onListen, autoplay, voice, nextId, nextVoice }) {
  const toEnglish = direction === 'ru-en';
  const answer = toEnglish ? card.term : card.translation;
  const label = partOfSpeechLabel(parts[card.id], 'en', copy.lang);
  const { ipa: transcription, meaning } = card;
  const speech = useVocabularyAudio({
    audio: card.audio ?? (card.id.startsWith('anki-') ? null : import.meta.env.BASE_URL + 'english-audio/' + card.id + '.wav'),
    id: card.id, term: card.term, definition: meaning, example: card.example, lang: 'en-US', language: 'en', autoplay, voice,
    nextId, nextVoice, onListen,
  });

  const playback = <SoundButton lang={copy.lang} label={copy.pronounce} {...speech.speaker('word')} />;
  return (
    <>
      <div className="english__word">
        {toEnglish ? <h2 lang="ru">{card.translation}</h2> : (
          <StudyTerm label={label} audio={playback}><h2 lang="en">{card.term}</h2></StudyTerm>
        )}
      </div>
      <div className="english__word-answer english__reserved" role="status" aria-hidden={!deck.revealed} inert={!deck.revealed}>
        {transcription && <p className="english__muted" lang="en">/{transcription}/</p>}
        {toEnglish ? (
          <StudyTerm label={label} audio={playback} visible={deck.revealed}>
            <p className="english__translation" lang="en">{answer}</p>
          </StudyTerm>
        ) : <p className="english__translation" lang="ru">{answer}</p>}
        {meaning && <p className="english__definition" lang="en">
          {meaning}{' '}<SoundButton lang={copy.lang} label={copy.playDefinition} {...speech.speaker('definition')} />
        </p>}
        {card.example && <p className="english__example" lang="en">
          {card.example}{' '}<SoundButton lang={copy.lang} label={copy.playExample} {...speech.speaker('example')} />
        </p>}
      </div>
      <AnswerChoices columns lang={toEnglish ? 'en' : 'ru'} copy={copy} prepareAnswer={speech.prepareAnswer}
        choices={deck.choices}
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

export function Words({ copy, deck, update, onRate, onListen, autoplay, voiceMode }) {
  const current = deck.pending[0];
  const card = cardForDay(current.id, deck.day, deck.choices);
  const next = deck.pending[1];
  return (
    <section className="english__panel">
      <WordCard key={deck.goal + ':' + deck.turn + ':' + current.id + ':' + current.direction}
        card={card} direction={current.direction} deck={deck} update={update} copy={copy}
        onRate={onRate} onListen={onListen} autoplay={autoplay} voice={voiceForCard('en', voiceMode, deck.turn)}
        nextId={next && cardForDay(next.id, deck.day).id} nextVoice={voiceForCard('en', voiceMode, deck.turn + 1)} />
    </section>
  );
}
