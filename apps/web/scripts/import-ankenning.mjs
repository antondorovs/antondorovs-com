import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const source = process.argv[2];
if (!source) throw new Error('Pass a checkout of xenohunter/ankenning as the first argument.');
const output = new URL('../src/modules/languages/decks/', import.meta.url);
const read = async (...parts) => JSON.parse(await readFile(join(source, 'data', ...parts), 'utf8'));
const { categories } = await read('meta', 'modules.json');
const modules = categories.flatMap(category => category.modules).filter(module => !module.adult);
const languages = ['fr', 'sr', 'es', 'de', 'zh'];
const cyrillic = 'абвгдђежзијклљмнњопрстћуфхцчџш';
const latin = 'a b v g d đ e ž z i j k l lj m n nj o p r s t ć u f h c č dž š'.split(' ');
const transliteration = new Map([...cyrillic].map((letter, index) => [letter, latin[index]]));
const unaccent = text => text.normalize('NFD').replace(/[\u0300\u0301\u0302\u030F]/g, '').normalize('NFC');
const clean = text => unaccent(text ?? '').replace(/\s+/g, ' ').trim();
const serbianLatin = text => clean(text).replace(/\p{Script=Cyrillic}/gu, (letter, index, word) => {
  const lower = letter.toLowerCase();
  const converted = transliteration.get(lower) ?? letter;
  if (lower === letter) return converted;
  const isUppercaseWord = /^[\p{Lu}]{2}/u.test(word.slice(index));
  return isUppercaseWord ? converted.toUpperCase() : converted[0].toUpperCase() + converted.slice(1);
});

function displayTerm(entry, id, language, pos) {
  const word = language === 'sr' ? serbianLatin(entry.w) : entry.w.normalize('NFC').trim();
  if (!['n', 'noun'].includes(pos) || id.startsWith('word-month-') || /^(janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre|enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre)$/i.test(word)) return word;
  const articles = { fr: { m: 'le', f: 'la', pl: 'les' }, es: { m: 'el', f: 'la', pl: 'los' }, de: { m: 'der', f: 'die', n: 'das', pl: 'die' } };
  const article = entry.art || articles[language]?.[entry.g];
  if (!article || word.startsWith(article + ' ') || word.startsWith(article) && /['’]$/.test(article)) return word;
  return article + (/['’]$/.test(article) ? '' : ' ') + word;
}

await mkdir(output, { recursive: true });
const inputs = await Promise.all(modules.map(async module => {
  const file = module.id + '.json';
  const [concepts, russian, ...target] = await Promise.all([
    read('concepts', file), read('lang', 'ru', file), ...languages.map(language => read('lang', language, file)),
  ]);
  return { concepts, russian, target };
}));

for (const [index, language] of languages.entries()) {
  const cards = new Map();
  const pairs = new Set();
  for (const { concepts, russian, target } of inputs) {
    for (const [id, concept] of Object.entries(concepts)) {
      const entry = target[index][id];
      const translation = russian[id];
      if (cards.has(id) || !entry?.w || !translation?.w
        || [entry, translation].some(item => /^(offensive|vulgar|slur)$/i.test(item.reg ?? ''))) continue;
      const term = displayTerm(entry, id, language, concept.pos);
      const gloss = [...new Set([translation.w, ...(translation.alt ?? [])].map(clean).filter(Boolean))].join(' · ');
      const pair = term + ':' + gloss;
      if (pairs.has(pair)) continue;
      const reading = language === 'zh' ? entry.read?.normalize('NFC') : undefined;
      if (language === 'sr' && /\p{Script=Cyrillic}/u.test(term)) throw new Error('Unconverted Serbian entry: ' + id);
      pairs.add(pair);
      cards.set(id, [id, term, gloss, reading, clean(translation.hint)]);
    }
  }
  const lines = [...cards.values()].map(card => {
    while (!card.at(-1)) card.pop();
    return '  ' + JSON.stringify(card);
  });
  await writeFile(new URL(language + '.json', output), '[\n' + lines.join(',\n') + '\n]\n');
  console.log(language, cards.size);
}
