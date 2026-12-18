const titles = {
  fr: {
    "articles": "Articles et genre",
    "present": "Présent",
    "agreement": "Adjectifs",
    "questions": "Questions et négation",
    "compose": "Passé composé",
    "imparfait": "Imparfait et événements passés",
    "future": "Futur proche et futur simple",
    "pronouns": "Pronoms compléments le, la, les, lui et leur",
    "prepositions": "Prépositions et articles contractés",
    "relative": "Pronoms relatifs"
  },
  sr: {
    "present": "Prezent i glagol biti",
    "gender": "Rod i slaganje",
    "accusative": "Akuzativ",
    "genitive": "Genitiv",
    "dative-locative": "Dativ i lokativ",
    "instrumental-vocative": "Instrumental i vokativ",
    "perfect": "Prošlo vreme: perfekat",
    "future": "Buduće vreme: futur I",
    "negation": "Pitanja, negacija i kratki oblici",
    "aspect": "Glagolski vid i konstrukcija sa da"
  },
  es: {
    "articles": "Artículos, género y número",
    "ser-estar-hay": "Ser, estar y hay",
    "present": "Presente",
    "pronouns": "Pronombres de complemento y gustar",
    "past": "Pretérito indefinido e imperfecto",
    "future": "Futuro próximo y futuro simple",
    "por-para": "Preposiciones por y para",
    "subjunctive": "Introducción al subjuntivo"
  },
  de: {
    "articles": "Artikel und Genus",
    "present": "Präsens und Modalverben",
    "word-order": "Wortstellung und trennbare Präfixe",
    "cases": "Akkusativ und Dativ",
    "prepositions": "Orts- und Richtungspräpositionen",
    "perfect": "Mündliche Vergangenheit: Perfekt",
    "negation": "Nicht und kein",
    "clauses": "Nebensätze mit weil, dass und wenn"
  },
  zh: {
    "word-order": "语序和时间",
    "shi-you-zai": "系词 是 和动词 有、在",
    "questions": "吗 字问句和疑问词",
    "negation": "用 不 和 没 表示否定",
    "measure-words": "量词",
    "de": "助词 的",
    "aspect": "了、过、着 和 正在 表示进行",
    "comparisons": "用 比 和 最 比较",
    "modals": "能愿动词和请求"
  }
};

export function grammarTitle(topic, course) {
  const title = titles[course]?.[topic.id] ?? topic.title.en ?? topic.title.ru;
  return title === topic.title.ru ? title : title + ' - ' + topic.title.ru;
}
