// Interface language is independent of the course and of the Russian gloss.
const labels = {
  en: {
    noun: 'noun', verb: 'verb', adj: 'adjective', adv: 'adverb', pron: 'pronoun',
    prep: 'preposition', conj: 'conjunction', num: 'numeral', det: 'determiner',
    interj: 'interjection', part: 'particle',
  },
  ru: {
    noun: 'существительное', verb: 'глагол', adj: 'прилагательное', adv: 'наречие', pron: 'местоимение',
    prep: 'предлог', conj: 'союз', num: 'числительное', det: 'определитель',
    interj: 'междометие', part: 'частица',
  },
  fr: {
    noun: 'nom', verb: 'verbe', adj: 'adjectif', adv: 'adverbe', pron: 'pronom',
    prep: 'préposition', conj: 'conjonction', num: 'numéral', det: 'déterminant',
    interj: 'interjection', part: 'particule',
  },
  de: {
    noun: 'Substantiv', verb: 'Verb', adj: 'Adjektiv', adv: 'Adverb', pron: 'Pronomen',
    prep: 'Präposition', conj: 'Konjunktion', num: 'Zahlwort', det: 'Determinativ',
    interj: 'Interjektion', part: 'Partikel',
  },
  es: {
    noun: 'sustantivo', verb: 'verbo', adj: 'adjetivo', adv: 'adverbio', pron: 'pronombre',
    prep: 'preposición', conj: 'conjunción', num: 'numeral', det: 'determinante',
    interj: 'interjección', part: 'partícula',
  },
  zh: {
    noun: '名词', verb: '动词', adj: '形容词', adv: '副词', pron: '代词',
    prep: '介词', conj: '连词', num: '数词', det: '限定词', interj: '叹词', part: '助词',
  },
  sr: {
    noun: 'именица', verb: 'глагол', adj: 'придев', adv: 'прилог', pron: 'заменица',
    prep: 'предлог', conj: 'везник', num: 'број', det: 'детерминатор',
    interj: 'узвик', part: 'речца',
  },
};

export function partOfSpeechLabel(entry, course, locale) {
  // A shared concept can have different grammatical forms in each course.
  const tag = typeof entry === 'string' ? entry : entry?.[course];
  const copy = labels[locale.split('-')[0]];
  return copy && Object.hasOwn(copy, tag) ? copy[tag] : null;
}
