// Rows use the same order as the locale columns below.
const labels = {
  en: `l1-practice|Formes des mots et collocations|Oblici reči i kolokacije|Formas de las palabras y colocaciones|Wortformen und Kollokationen|词形和固定搭配
present-perfect|Present perfect|Present perfect|Present perfect|Present Perfect|现在完成时
past-continuous|Past continuous et past simple|Past continuous i past simple|Pasado continuo y pasado simple|Past Continuous und Past Simple|过去进行时和一般过去时
compare-tenses|Choix du temps verbal|Izbor glagolskog vremena|Elección del tiempo verbal|Wahl der Zeitform|时态选择
l3-practice|Classes de mots et expressions figées|Vrste reči i ustaljeni izrazi|Clases de palabras y expresiones fijas|Wortarten und feste Wendungen|词类和固定表达
l4-practice|Questions, accords et verbes à particule|Pitanja, slaganje i frazalni glagoli|Preguntas, concordancia y verbos frasales|Fragen, Kongruenz und Partikelverben|疑问句、一致关系和短语动词
l5-practice|Prépositions et accords|Predlozi i slaganje|Preposiciones y concordancia|Präpositionen und Kongruenz|介词和一致关系
l6-practice|Formes des mots et des verbes|Oblici reči i glagola|Formas de palabras y verbos|Wort- und Verbformen|词形和动词形式
l7-practice|Used to, be used to, get used to|Used to, be used to, get used to|Used to, be used to, get used to|Used to, be used to, get used to|Used to、be used to 和 get used to
l8-practice|Futur et projets|Buduće vreme i planovi|Futuro y planes|Zukunftsformen und Pläne|将来时和计划
l9-practice|Infinitifs et prépositions|Infinitiv i predlozi|Infinitivos y preposiciones|Infinitive und Präpositionen|不定式和介词
l10-practice|Discours indirect|Indirektni govor|Estilo indirecto|Indirekte Rede|间接引语
l11-practice|Voix passive|Pasiv|Voz pasiva|Passiv|被动语态
l12-practice|Adverbes de degré|Prilozi za stepen|Adverbios de grado|Gradadverbien|程度副词
l13-practice|So et such|So i such|So y such|So und such|So 和 such
l14-practice|Prépositions et compléments verbaux|Predlozi i glagolske dopune|Preposiciones y complementos verbales|Präpositionen und Verbergänzungen|介词和动词补语
l15-practice|Choix du mot et de sa forme|Izbor reči i oblika|Elección de palabras y formas|Wort- und Formwahl|选词和词形
l16-practice|Gérondifs et infinitifs|Gerund i infinitiv|Gerundios e infinitivos|Gerundien und Infinitive|动名词和不定式
l16-people|Adjectifs et formes des mots|Pridevi i oblici reči|Adjetivos y formas de las palabras|Adjektive und Wortformen|形容词和词形`,
  fr: `articles|Articles and gender|Articles et genre|Članovi i rod|Artículos y género|Artikel und Genus|冠词和阴阳性
present|Present tense|Présent|Sadašnje vreme|Presente|Präsens|现在时
agreement|Adjectives|Adjectifs|Pridevi|Adjetivos|Adjektive|形容词
questions|Questions and negation|Questions et négation|Pitanja i negacija|Preguntas y negación|Fragen und Verneinung|疑问句和否定句
compose|Passé composé|Passé composé|Passé composé|Passé composé|Passé composé|复合过去时
imparfait|Imparfait and past events|Imparfait et événements passés|Imparfait i događaji u prošlosti|Imparfait y hechos pasados|Imparfait und vergangene Ereignisse|未完成过去时和过去事件
future|Near future and simple future|Futur proche et futur simple|Bliska i prosta budućnost|Futuro próximo y futuro simple|Nahes Futur und Futur simple|最近将来时和简单将来时
pronouns|Object pronouns le, la, les, lui and leur|Pronoms compléments le, la, les, lui et leur|Objekatske zamenice le, la, les, lui i leur|Pronombres de complemento le, la, les, lui y leur|Objektpronomen le, la, les, lui und leur|宾语代词 le、la、les、lui 和 leur
prepositions|Prepositions and article contractions|Prépositions et articles contractés|Predlozi i sažeti članovi|Preposiciones y contracción de artículos|Präpositionen und verschmolzene Artikel|介词和缩合冠词
relative|Relative pronouns|Pronoms relatifs|Odnosne zamenice|Pronombres relativos|Relativpronomen|关系代词`,
  sr: `present|Present tense and biti|Présent et verbe biti|Prezent i glagol biti|Presente y verbo biti|Präsens und das Verb biti|现在时和动词 biti
gender|Gender and agreement|Genre et accord|Rod i slaganje|Género y concordancia|Genus und Kongruenz|性和一致关系
accusative|Accusative case|Accusatif|Akuzativ|Acusativo|Akkusativ|宾格
genitive|Genitive case|Génitif|Genitiv|Genitivo|Genitiv|属格
dative-locative|Dative and locative|Datif et locatif|Dativ i lokativ|Dativo y locativo|Dativ und Lokativ|与格和处所格
instrumental-vocative|Instrumental and vocative|Instrumental et vocatif|Instrumental i vokativ|Instrumental y vocativo|Instrumental und Vokativ|工具格和呼格
perfect|Past tense: perfekat|Passé : perfekat|Prošlo vreme: perfekat|Pasado: perfekat|Vergangenheit: perfekat|过去时 perfekat
future|Future tense: futur I|Futur : futur I|Buduće vreme: futur I|Futuro: futur I|Zukunft: futur I|将来时 futur I
negation|Questions, negation and short forms|Questions, négation et formes courtes|Pitanja, negacija i kratki oblici|Preguntas, negación y formas breves|Fragen, Verneinung und Kurzformen|疑问句、否定句和短形式
aspect|Aspect and the da construction|Aspect et construction avec da|Glagolski vid i konstrukcija sa da|Aspecto y construcción con da|Aspekt und da-Konstruktion|动词体和 da 结构`,
  es: `articles|Articles, gender and number|Articles, genre et nombre|Članovi, rod i broj|Artículos, género y número|Artikel, Genus und Numerus|冠词、性和数
ser-estar-hay|Ser, estar and hay|Ser, estar et hay|Ser, estar i hay|Ser, estar y hay|Ser, estar und hay|Ser、estar 和 hay
present|Present tense|Présent|Sadašnje vreme|Presente|Präsens|现在时
pronouns|Object pronouns and gustar|Pronoms compléments et gustar|Objekatske zamenice i gustar|Pronombres de complemento y gustar|Objektpronomen und gustar|宾语代词和 gustar
past|Pretérito indefinido and imperfecto|Pretérito indefinido et imperfecto|Pretérito indefinido i imperfecto|Pretérito indefinido e imperfecto|Pretérito indefinido und imperfecto|简单过去时和过去未完成时
future|Near future and simple future|Futur proche et futur simple|Bliska i prosta budućnost|Futuro próximo y futuro simple|Nahes Futur und Futur simple|最近将来时和简单将来时
por-para|Prepositions por and para|Prépositions por et para|Predlozi por i para|Preposiciones por y para|Präpositionen por und para|介词 por 和 para
subjunctive|Introduction to the subjunctive|Introduction au subjonctif|Uvod u subjunktiv|Introducción al subjuntivo|Einführung in den Subjuntivo|虚拟式入门`,
  de: `articles|Articles and gender|Articles et genre|Članovi i rod|Artículos y género|Artikel und Genus|冠词和性
present|Present tense and modal verbs|Présent et verbes modaux|Sadašnje vreme i modalni glagoli|Presente y verbos modales|Präsens und Modalverben|现在时和情态动词
word-order|Word order and separable prefixes|Ordre des mots et préfixes séparables|Red reči i odvojivi prefiksi|Orden de las palabras y prefijos separables|Wortstellung und trennbare Präfixe|语序和可分前缀
cases|Accusative and dative|Accusatif et datif|Akuzativ i dativ|Acusativo y dativo|Akkusativ und Dativ|宾格和与格
prepositions|Prepositions of place and direction|Prépositions de lieu et de direction|Predlozi za mesto i pravac|Preposiciones de lugar y dirección|Orts- und Richtungspräpositionen|地点和方向介词
perfect|Spoken past tense: Perfekt|Passé à l’oral : Perfekt|Prošlo vreme u govoru: Perfekt|Pasado hablado: Perfekt|Mündliche Vergangenheit: Perfekt|口语过去时 Perfekt
negation|Nicht and kein|Nicht et kein|Nicht i kein|Nicht y kein|Nicht und kein|Nicht 和 kein
clauses|Subordinate clauses with weil, dass and wenn|Subordonnées avec weil, dass et wenn|Zavisne rečenice sa weil, dass i wenn|Subordinadas con weil, dass y wenn|Nebensätze mit weil, dass und wenn|Weil、dass 和 wenn 引导的从句`,
  zh: `word-order|Word order and time|Ordre des mots et temps|Red reči i vreme|Orden de las palabras y tiempo|Wortstellung und Zeitangaben|语序和时间
shi-you-zai|The copula 是 and the verbs 有 and 在|Copule 是 et verbes 有 et 在|Kopula 是 i glagoli 有 i 在|Cópula 是 y verbos 有 y 在|Kopula 是 und die Verben 有 und 在|系词 是 和动词 有、在
questions|Questions with 吗 and question words|Questions avec 吗 et mots interrogatifs|Pitanja sa 吗 i upitnim rečima|Preguntas con 吗 y palabras interrogativas|Fragen mit 吗 und Fragewörtern|吗 字问句和疑问词
negation|Negation with 不 and 没|Négation avec 不 et 没|Negacija sa 不 i 没|Negación con 不 y 没|Verneinung mit 不 und 没|用 不 和 没 表示否定
measure-words|Measure words|Classificateurs|Klasifikatori|Clasificadores|Zähleinheitswörter|量词
de|The particle 的|Particule 的|Rečca 的|Partícula 的|Die Partikel 的|助词 的
aspect|Particles 了, 过, 着 and actions in progress with 正在|Particules 了, 过, 着 et actions en cours avec 正在|Rečce 了, 过, 着 i radnje u toku sa 正在|Partículas 了, 过, 着 y acciones en curso con 正在|Partikeln 了, 过, 着 und laufende Handlungen mit 正在|了、过、着 和 正在 表示进行
comparisons|Comparisons with 比 and 最|Comparaisons avec 比 et 最|Poređenja sa 比 i 最|Comparaciones con 比 y 最|Vergleiche mit 比 und 最|用 比 和 最 比较
modals|Modal verbs and requests|Verbes modaux et demandes|Modalni glagoli i molbe|Verbos modales y peticiones|Modalverben und Bitten|能愿动词和请求`,
};

const locales = ['en', 'fr', 'sr', 'es', 'de', 'zh'];
const topicsByCourse = Object.fromEntries(Object.entries(labels).map(([course, rows]) => [
  course, Object.fromEntries(rows.split('\n').map(row => {
    const [id, ...titles] = row.split('|');
    const columns = course === 'en' ? locales.slice(1) : locales;
    return [id, Object.fromEntries(columns.map((locale, index) => [locale, titles[index]]))];
  })),
]));

export function grammarTitle(topic, course, locale) {
  const local = topicsByCourse[course]?.[topic.id];
  const key = locale === 'sr-Latn' ? 'sr' : locale;
  const first = local?.[key] ?? local?.en ?? topic.title.en ?? topic.title.ru;
  return first === topic.title.ru ? first : first + ' — ' + topic.title.ru;
}
