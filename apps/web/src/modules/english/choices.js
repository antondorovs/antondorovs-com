import { shuffled } from '../../shared/shuffled.js';
import { wordGroups } from './data/wordGroups.js';
import { allCards } from './data/vocabulary.js';

const byId = new Map(allCards.map(card => [card.id, card]));
const pools = new Map();

function group(cards) {
  for (const card of cards) pools.set(card.id, cards);
}

for (const ids of wordGroups) group(ids.map(id => byId.get(id)));

// The Anki units are ordered in sets of 20. Keep distractors close to the
// current unit without scanning or shuffling the entire deck on each answer.
const imported = allCards.filter(card => card.id.startsWith('anki-'));
for (let i = 0; i < imported.length; i += 20) group(imported.slice(i, i + 20));

export { shuffled };

function translations(card) {
  return card.translation.toLowerCase().replaceAll('ё', 'е').split(/, | или /);
}

export function wordChoices(card, direction) {
  const field = direction === 'ru-en' ? 'term' : 'translation';
  const answers = new Set(translations(card));
  const options = new Set([card[field]]);
  for (const other of shuffled(pools.get(card.id))) {
    if (card.term === other.term || translations(other).some(value => answers.has(value))) continue;
    options.add(other[field]);
    if (options.size === 4) break;
  }
  return shuffled(options);
}
