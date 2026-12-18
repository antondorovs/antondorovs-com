import essential from './essentialWords.json' with { type: 'json' };
import { lessonCards } from './lessons.js';
import { ipa } from './pronunciation.js';
import { meanings } from './meanings.js';

// Keep a separate speech key for each example, but one rating history per word.
// Existing lesson IDs come first so saved ratings and unfinished rounds stay valid.
export const allCards = [
  ...lessonCards.map(card => ({ ...card, ipa: card.ipa || ipa[card.id], meaning: card.meaning || meanings[card.id] })),
  ...essential.map(([id, term, translation, ipa, meaning, example]) => ({ id, term, translation, ipa, meaning, example })),
];

const byTerm = new Map();
const variants = new Map();
for (const card of allCards) {
  const key = card.term.toLowerCase();
  if (!byTerm.has(key)) {
    byTerm.set(key, card);
    variants.set(card.id, []);
  }
  variants.get(byTerm.get(key).id).push(card);
}

export const vocabulary = [...byTerm.values()];

export function cardForDay(id, day, savedChoices) {
  const options = variants.get(id);
  if (options.length === 1) return options[0];
  // The same meaning is used for both directions. Preserve a previously displayed answer across the import.
  const index = Math.abs(Date.parse(day) / 86_400_000) % options.length;
  const current = options[index];
  if (!savedChoices || savedChoices.includes(current.translation) || savedChoices.includes(current.term)) return current;
  return options.find(card => savedChoices.includes(card.translation)) ?? current;
}
