import { shuffled } from '../../shared/shuffled.js';

const normalize = text => text.normalize('NFC').trim().toLowerCase();
const keyParts = text => text.split(' · ').map(part => normalize(part.replace(/\s*\([^)]*\)/g, '')));
const sameGloss = (first, second) => keyParts(first).some(part => keyParts(second).includes(part));

export function languageWordChoices(cards, card, toTarget) {
  const field = toTarget ? 'term' : 'translation';
  const answer = card[field];
  const options = [];
  for (const candidate of shuffled(cards)) {
    if (candidate.id === card.id || normalize(candidate.term) === normalize(card.term)
      || sameGloss(candidate.translation, card.translation)
      || options.some(option => sameGloss(option, candidate[field]))) continue;
    options.push(candidate[field]);
    if (options.length === 3) break;
  }
  return shuffled([answer, ...options]);
}
