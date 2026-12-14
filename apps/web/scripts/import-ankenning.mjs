import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { createHash } from 'node:crypto';

const source = process.argv[2];
if (!source) throw new Error('Pass a checkout of xenohunter/ankenning as the first argument.');
const output = new URL('../src/modules/languages/decks/', import.meta.url);
const media = new URL('../public/assets/language-audio/', import.meta.url);
const read = async (...parts) => JSON.parse(await readFile(join(source, 'data', ...parts), 'utf8'));
const { categories } = await read('meta', 'modules.json');
const modules = categories.flatMap(category => category.modules).filter(module => !module.adult);
const languages = ['fr', 'sr', 'es', 'de', 'zh'];
const cyrillic = 'абвгдђежзијклљмнњопрстћуфхцчџш';
const latin = 'a b v g d đ e ž z i j k l lj m n nj o p r s t ć u f h c č dž š'.split(' ');
const transliteration = new Map([...cyrillic].map((letter, index) => [letter, latin[index]]));
const unaccent = text => text.normalize('NFD').replace(/[\u0300\u0301\u0302\u030F]/g, '').normalize('NFC');
const clean = text => unaccent(text ?? '').replace(/\s+/g, ' ').trim();
const serbianLatin = text => (text ?? '').normalize('NFC').replace(/\p{Script=Cyrillic}/gu, (letter, index, word) => {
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
await mkdir(media, { recursive: true });
const text = (line, language) => {
  const value = line?.replace(/[{}]/g, '').trim();
  return language === 'sr' ? serbianLatin(value) : value;
};

const inputs = await Promise.all(modules.map(async module => {
  const file = module.id + '.json';
  const [concepts, russian, ipa, examples, target, targetExamples] = await Promise.all([
    read('concepts', file), read('lang', 'ru', file), read('ipa', 'fr', file), read('ex', 'ru', file),
    Promise.all(languages.map(language => read('lang', language, file))),
    Promise.all(languages.map(language => read('ex', language, file))),
  ]);
  return { concepts, russian, target, ipa, examples, targetExamples };
}));

for (const [index, language] of languages.entries()) {
  const cards = new Map();
  const pairs = new Set();
  const clips = await read('audio', language, 'manifest.json');
  for (const { concepts, russian, target, ipa, examples, targetExamples } of inputs) {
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
      const entries = targetExamples[index][id] ?? [];
      const aligned = entries.findIndex((example, offset) => example.t && example.p !== 0
        && examples[id]?.[offset]?.t && examples[id][offset].p !== 0);
      const example = aligned >= 0 ? entries[aligned] : entries.find(entry => entry.t);
      const exampleTranslation = aligned >= 0 ? text(examples[id][aligned].t, 'ru') : null;
      const transcript = language === 'fr' ? ipa[id] : null;
      const details = [text(entry.def, language), text(example?.t, language), exampleTranslation, transcript];
      if (language === 'sr' && details.slice(0, 2).some(value => /\p{Script=Cyrillic}/u.test(value ?? ''))) {
        throw new Error('Unconverted Serbian context: ' + id);
      }
      cards.set(id, [id, term, gloss, reading, clean(translation.hint), ...details]);
    }
  }
  const clipFiles = [...new Set([...cards.keys()].map(id => clips[id]?.file).filter(Boolean))];
  const bytes = await Promise.all(clipFiles.map(file => readFile(join(source, 'data', 'audio', language, file))));
  let offset = 0;
  const offsets = new Map(clipFiles.map((file, index) => {
    const length = bytes[index].byteLength;
    const location = [offset, length];
    offset += length;
    return [file, location];
  }));
  const pack = Buffer.concat(bytes);
  const revision = createHash('sha256').update(pack).digest('hex').slice(0, 12);
  const packName = language + '-' + revision + '.mp3';
  await writeFile(new URL(packName, media), pack);
  const lines = [...cards.values()].map(card => {
    const location = offsets.get(clips[card[0]]?.file);
    if (location) card.push([packName, ...location]);
    while (!card.at(-1)) card.pop();
    return '  ' + JSON.stringify(card);
  });
  await writeFile(new URL(language + '.json', output), '[\n' + lines.join(',\n') + '\n]\n');
  console.log(language, cards.size, clipFiles.length, packName, pack.byteLength);
}
