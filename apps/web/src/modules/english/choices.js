import { shuffled } from '../../shared/shuffled.js';
import { wordGroups } from './data/wordGroups.js';
import { vocabulary } from './data/lessons.js';

const byId = new Map(vocabulary.map(card => [card.id, card]));

export { shuffled };

export function wordChoices(card, direction) {
  const field = direction === 'ru-en' ? 'term' : 'translation';
  const pool = wordGroups.find(ids => ids.includes(card.id));
  const candidates = pool ? pool.map(id => byId.get(id)).filter(Boolean) : vocabulary;
  const answer = card[field];
  const others = new Set(candidates.map(item => item[field]));
  others.delete(answer);
  return shuffled([answer, ...shuffled(others).slice(0, 3)]);
}
