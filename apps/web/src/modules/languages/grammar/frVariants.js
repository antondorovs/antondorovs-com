import { exercise as e, rows } from './variants.js';

const nouns = rows(`
livre|livres|m|книгу|книги
cahier|cahiers|m|тетрадь|тетради
crayon|crayons|m|карандаш|карандаши
dossier|dossiers|m|папку|папки
ticket|tickets|m|билет|билеты
manteau|manteaux|m|пальто|пальто
chapeau|chapeaux|m|шляпу|шляпы
journal|journaux|m|газету|газеты
billet|billets|m|билет|билеты
photo|photos|f|фотографию|фотографии
lettre|lettres|f|письмо|письма
valise|valises|f|чемодан|чемоданы
carte|cartes|f|карту|карты
bouteille|bouteilles|f|бутылку|бутылки
adresse|adresses|F|адрес|адреса
enveloppe|enveloppes|F|конверт|конверты
affiche|affiches|F|афишу|афиши
agenda|agendas|M|ежедневник|ежедневники
ouvrage|ouvrages|M|издание|издания
`);

const food = rows(`
lait|du|молока
sucre|du|сахара
sel|du|соли
fromage|du|сыра
riz|du|риса
chocolat|du|шоколада
beurre|du|масла
miel|du|мёда
café|du|кофе
farine|de la|муки
soupe|de la|супа
confiture|de la|варенья
crème|de la|сливок
levure|de la|дрожжей
semoule|de la|манки
huile|de l’|масла
eau|de l’|воды
ail|de l’|чеснока
avoine|de l’|овса
`);

const verbs = rows(`
préparer|le dîner|готовить ужин|prépare|préparons|préparez|préparent|préparé|préparer
lire|le journal|читать газету|lis|lisons|lisez|lisent|lu|lire
écrire|un message|писать сообщение|écris|écrivons|écrivez|écrivent|écrit|écrire
prendre|le train|ехать на поезде|prends|prenons|prenez|prennent|pris|prendre
faire|une promenade|гулять|fais|faisons|faites|font|fait|fer
finir|un exercice|заканчивать упражнение|finis|finissons|finissez|finissent|fini|finir
choisir|un livre|выбирать книгу|choisis|choisissons|choisissez|choisissent|choisi|choisir
mettre|la table|накрывать на стол|mets|mettons|mettez|mettent|mis|mettre
ouvrir|la fenêtre|открывать окно|ouvre|ouvrons|ouvrez|ouvrent|ouvert|ouvrir
voir|un ami|видеться с другом|vois|voyons|voyez|voient|vu|verr
boire|du thé|пить чай|bois|buvons|buvez|boivent|bu|boire
apprendre|une chanson|разучивать песню|apprends|apprenons|apprenez|apprennent|appris|apprendre
attendre|le bus|ждать автобус|attends|attendons|attendez|attendent|attendu|attendre
envoyer|un courriel|отправлять письмо|envoie|envoyons|envoyez|envoient|envoyé|enverr
recevoir|un colis|получать посылку|reçois|recevons|recevez|reçoivent|reçu|recevr
vendre|des légumes|продавать овощи|vends|vendons|vendez|vendent|vendu|vendre
répondre|aux questions|отвечать на вопросы|réponds|répondons|répondez|répondent|répondu|répondre
décrire|une photo|описывать фотографию|décris|décrivons|décrivez|décrivent|décrit|décrire
traduire|un texte|переводить текст|traduis|traduisons|traduisez|traduisent|traduit|traduire
`);

const places = rows(`
cinéma|cinémas|m|в кино|из кино|кинотеатр
théâtre|théâtres|m|в театр|из театра|театр
musée|musées|m|в музей|из музея|музей
bureau|bureaux|m|в офис|из офиса|офис
marché|marchés|m|на рынок|с рынка|рынок
restaurant|restaurants|m|в ресторан|из ресторана|ресторан
parc|parcs|m|в парк|из парка|парк
palais|palais|m|во дворец|из дворца|дворец
jardin|jardins|m|в сад|из сада|сад
gare|gares|f|на вокзал|с вокзала|вокзал
bibliothèque|bibliothèques|f|в библиотеку|из библиотеки|библиотека
piscine|piscines|f|в бассейн|из бассейна|бассейн
pharmacie|pharmacies|f|в аптеку|из аптеки|аптека
mairie|mairies|f|в мэрию|из мэрии|мэрия
patinoire|patinoires|f|на каток|с катка|каток
école|écoles|F|в школу|из школы|школа
université|universités|F|в университет|из университета|университет
aéroport|aéroports|M|в аэропорт|из аэропорта|аэропорт
atelier|ateliers|M|в мастерскую|из мастерской|мастерская
`);

const adjectives = rows(`grand|grande|grands|grandes|mur|porte|Эта стена большая.|Эта дверь большая.|Эти стены тоже большие.|Все эти двери большие.
petit|petite|petits|petites|bureau|table|Этот письменный стол маленький.|Этот стол маленький.|Эти письменные столы тоже маленькие.|Все эти столы маленькие.
vert|verte|verts|vertes|pull|veste|Этот свитер зелёный.|Эта куртка зелёная.|Эти свитеры тоже зелёные.|Все эти куртки зелёные.
bleu|bleue|bleus|bleues|bonnet|écharpe|Эта шапка синяя.|Этот шарф синий.|Эти шапки тоже синие.|Все эти шарфы синие.
noir|noire|noirs|noires|pantalon|robe|Эти брюки чёрные.|Это платье чёрное.|Эти пары брюк тоже чёрные.|Все эти платья чёрные.
blanc|blanche|blancs|blanches|manteau|nappe|Это пальто белое.|Эта скатерть белая.|Эти пальто тоже белые.|Все эти скатерти белые.
gris|grise|gris|grises|coussin|couverture|Эта подушка серая.|Этот плед серый.|Эти подушки тоже серые.|Все эти пледы серые.
long|longue|longs|longues|film|lettre|Этот фильм длинный.|Это письмо длинное.|Эти фильмы тоже длинные.|Все эти письма длинные.
court|courte|courts|courtes|message|histoire|Это сообщение короткое.|Эта история короткая.|Эти сообщения тоже короткие.|Все эти истории короткие.
léger|légère|légers|légères|carton|boîte|Эта картонная коробка лёгкая.|Эта коробка лёгкая.|Эти картонные коробки тоже лёгкие.|Все эти коробки лёгкие.
lourd|lourde|lourds|lourdes|sac|valise|Эта сумка тяжёлая.|Этот чемодан тяжёлый.|Эти сумки тоже тяжёлые.|Все эти чемоданы тяжёлые.
chaud|chaude|chauds|chaudes|repas|soupe|Этот обед горячий.|Этот суп горячий.|Эти обеды тоже горячие.|Все эти супы горячие.
froid|froide|froids|froides|plat|boisson|Это блюдо холодное.|Этот напиток холодный.|Эти блюда тоже холодные.|Все эти напитки холодные.
neuf|neuve|neufs|neuves|vélo|voiture|Этот велосипед новый.|Эта машина новая.|Эти велосипеды тоже новые.|Все эти машины новые.
ancien|ancienne|anciens|anciennes|bâtiment|maison|Это здание старинное.|Этот дом старинный.|Эти здания тоже старинные.|Все эти дома старинные.
cher|chère|chers|chères|billet|bague|Этот билет дорогой.|Это кольцо дорогое.|Эти билеты тоже дорогие.|Все эти кольца дорогие.
sec|sèche|secs|sèches|vêtement|serviette|Этот предмет одежды сухой.|Это полотенце сухое.|Эти предметы одежды тоже сухие.|Все эти полотенца сухие.
complet|complète|complets|complètes|dossier|collection|Это дело укомплектовано.|Эта коллекция полная.|Эти дела тоже укомплектованы.|Все эти коллекции полные.
ouvert|ouverte|ouverts|ouvertes|magasin|fenêtre|Этот магазин открыт.|Это окно открыто.|Эти магазины тоже открыты.|Все эти окна открыты.
`);

const definite = gender => gender === 'f' ? 'la' : gender === 'm' ? 'le' : 'l’';
const articleGap = article => article.endsWith('’') ? '___' : '___ ';
const je = form => /^[aeiouéèê]/i.test(form) ? 'J’' + form : 'Je ' + form;
const cap = text => text[0].toUpperCase() + text.slice(1);
const negated = complement => complement.replace(/^(?:un|une|du|des) ([a-zéè].*)$/i,
  (_, rest) => /^[aeiouéèê]/i.test(rest) ? 'd’' + rest : 'de ' + rest);
const pluralOf = noun => noun.endsWith('eau') ? noun + 'x' : /[sxz]$/.test(noun) ? noun : noun + 's';
const imperfect = (nous, ending) => nous.slice(0, -3) + ending;
const articles = nouns.flatMap(([noun, plural, gender, ru, ruPlural], index) => {
  const article = definite(gender);
  const indefinite = gender.toLowerCase() === 'f' ? 'une' : 'un';
  const [product, partitive, productRu] = food[index];
  const negative = partitive === 'de l’' ? 'd’' : 'de';
  return [
    e(`Montre-moi ${articleGap(article)}${noun} dont tu viens de parler.`, `Покажи мне ${ru}. Ты только что об этом говорил(а).`, article, ['le', 'la', 'l’', 'les'], 'Предмет уже назван. Нужен определённый артикль; перед гласной le и la сокращаются до l’.'),
    e(`Il me faut ___ ${noun}, peu importe ${indefinite === 'une' ? 'laquelle' : 'lequel'}.`, `Мне нужно взять любую подходящую вещь: ${ru}.`, indefinite, ['un', 'une', 'les', 'du'], 'Речь идёт об одном любом предмете. Существительное требует un или une по роду.'),
    e(`Nous avons acheté ___ ${plural} en plus, sans préciser le nombre.`, `Мы дополнительно купили ${ruPlural}, не уточняя количество.`, 'des', ['les', 'une', 'du'], 'Для неопределённого количества исчисляемых предметов во множественном числе употребляется des.', 'Article indéfini'),
    e(`Pour cette recette, il faut ${articleGap(partitive)}${product}, mais pas beaucoup.`, `Для этого рецепта нужно немного ${productRu}.`, partitive, ['du', 'de la', 'de l’', 'des'], 'Для неопределённого количества неисчисляемого продукта нужны du, de la или de l’.'),
    e(`Je ne vois pas ${articleGap(negative)}${product} dans le placard.`, `Я не вижу в шкафу ${productRu}.`, negative, ['de', 'd’', 'du', 'de la'], 'В обычном отрицании после pas частичный артикль заменяется на de или d’ перед гласной.'),
  ];
});

const present = verbs.flatMap(([inf, complement, ru, first, plural, polite, third]) => {
  const presentForms = [first, plural, polite, third, inf, first + 's'];
  const firstPrompt = je(first).startsWith('J’') ? 'J’___' : 'Je ___';
  return [
    e(`${firstPrompt} ${complement} en ce moment.`, `Сейчас я занят(а) тем, чтобы ${ru}.`, first, presentForms, 'В настоящем времени форма глагола зависит от подлежащего je.', inf),
    e(`Tous les samedis, nous ___ ${complement} après le petit déjeuner.`, `По субботам после завтрака у нас принято ${ru}.`, plural, presentForms, 'С nous нужно окончание -ons.', inf),
    e(`Vous ___ ${complement} d’habitude le matin ?`, `Вы обычно предпочитаете ${ru} утром?`, polite, presentForms, 'С vous используется форма второго лица множественного числа.', inf),
    e(`Ils ___ ${complement} ensemble cette semaine.`, `На этой неделе они договорились вместе ${ru}.`, third, [first, plural, polite, inf], 'С ils используется форма третьего лица множественного числа.', inf),
    e(`D’habitude, on ___ ${complement} avant neuf heures.`, `Обычно до девяти часов у нас принято ${ru}.`, ({ lire:'lit', écrire:'écrit', prendre:'prend', faire:'fait', finir:'finit', choisir:'choisit', mettre:'met', voir:'voit', boire:'boit', apprendre:'apprend', attendre:'attend', recevoir:'reçoit', vendre:'vend', répondre:'répond', décrire:'décrit', traduire:'traduit' })[inf] ?? first,
      [plural, polite, third], 'Местоимение on управляет формой третьего лица единственного числа, как il или elle.', inf),
  ];
});

const agreement = adjectives.flatMap(([masc, fem, mascPlural, femPlural, m, f, ruM, ruF, ruMP, ruFP]) => {
  const forms = [masc, fem, mascPlural, femPlural, masc + 'ment', fem + 's'];
  const fArticle = /^[aeioué]/.test(f) ? 'L’' : 'La ';
  return [
    e(`Ce ${m} est ___.`, ruM, masc, forms, 'Мужской род и единственное число определяются существительным.', masc),
    e(`${fArticle}${f} est ___.`, ruF, fem, forms, 'Женский род и единственное число определяются существительным.', masc),
    e(`Ces ${pluralOf(m)} sont ___, eux aussi.`, ruMP, mascPlural, forms, 'Прилагательное относится к существительному мужского рода во множественном числе.', masc),
    e(`Ces ${pluralOf(f)} sont toutes ___.`, ruFP, femPlural, forms, 'Прилагательное относится к существительному женского рода во множественном числе.', masc),
    e(`La première ${f} est ___, mais je n’ai pas encore vu les autres.`, `${ruF} Речь о первой, остальные я ещё не видел(а).`, fem, forms, 'Première указывает на одну вещь женского рода; сказуемое прилагательное с ней согласуется.', masc),
  ];
});

const questions = verbs.flatMap(([inf, complement, ru, first, plural, polite], index) => {
  const [place, , gender, ruTo] = places[index];
  const destination = gender === 'm' ? 'au ' + place : gender === 'f' ? 'à la ' + place : 'à l’' + place;
  const afterNe = /^[aeiouéèê]/i.test(first) ? 'n’' + first : 'ne ' + first;
  return [
    e(`___ vous ${polite} ${complement} ? — Oui, bien sûr.`, `Вы собираетесь ${ru}? Да, конечно.`, 'Est-ce que', ['Qu’est-ce que', 'Est-ce qui', 'Que fait'], 'Est-ce que вводит общий вопрос, на который можно ответить oui или non.'),
    e(`___ est-ce que vous allez ${inf} ${complement} ? — Demain matin.`, `Когда вы будете ${ru}? Завтра утром.`, 'Quand', ['Pourquoi', 'Combien', 'Qui'], 'Ответ demain matin обозначает время. Его спрашивают словом quand.'),
    e(`___ est-ce que vous allez ? — ${cap(destination)}.`, `Куда вы идёте? Я иду ${ruTo}.`, 'Où', ['Quand', 'Combien', 'Pourquoi'], 'Направление движения спрашивают с où.'),
    e(`Je ${afterNe} ___ ${negated(complement)} aujourd’hui.`, `Сегодня я не буду ${ru}.`, 'pas', ['si', 'bien', 'oui'], 'В обычном отрицании ne или n’ находится перед глаголом, а pas после.', 'Négation simple'),
    e(`Avant, nous aimions ${inf} ${complement}. Maintenant, nous ne ${plural} ___ ${negated(complement)}.`, `Раньше мы любили ${ru}, а теперь больше этого не делаем.`, 'plus', ['jamais', 'rien', 'personne'], 'Ne … plus выражает прекращение привычки, которая существовала раньше.', 'Cessation d’une habitude'),
  ];
});

const motionVerbs = rows(`partie|уехала
arrivée|прибыла
entrée|вошла
sortie|вышла
venue|пришла
revenue|вернулась
rentrée|вернулась домой
retournée|вернулась обратно
montée|поднялась
descendue|спустилась
restée|осталась
tombée|упала
devenue|стала
née|родилась
passée|зашла
allée|пошла
repartie|снова уехала
apparue|появилась
parvenue|добралась`);

const past = verbs.flatMap(([inf, complement, ru, first, plural, , , participle], index) => {
  const stem = /re$/.test(inf) ? inf.slice(0, -1) : inf;
  const pastForms = [participle, inf, first, imperfect(plural, 'ais'), stem + 'ai', participle + 's'];
  const [motion, ruMotion] = motionVerbs[index];
  const motionClause = motion === 'devenue' ? 'responsable de l’équipe'
    : motion === 'parvenue' ? 'à destination'
      : motion === 'restée' ? 'sur place' : 'hier matin';
  return [
    e(`Hier soir, j’ai ___ ${complement}.`, `Вчера вечером я успел(а) ${ru}.`, participle, pastForms, 'После вспомогательного avoir нужна форма participe passé.', inf),
    e(`Nous n’___ pas ${participle} ${negated(complement)} hier.`, `Вчера мы не стали ${ru}.`, 'avons', ['avez', 'sommes', 'étions'], 'При отрицании ne … pas ставится вокруг вспомогательного avons.'),
    e(`Avez-vous déjà ___ ${complement} ?`, `Вы уже успели ${ru}?`, participle, pastForms, 'При инверсии меняется положение вспомогательного глагола, а причастие сохраняет свою форму.', inf),
    e(`Elle ___ ${motion} ${motionClause}.`, `Она ${ruMotion}${motion === 'devenue' ? ' руководителем команды' : motion === 'parvenue' ? ' до места назначения' : motion === 'restée' ? ' на месте' : ' вчера утром'}.`, 'est', ['a', 'sont', 'es'], 'В passé composé с этим употреблением глагола нужно être; с elle — est.', 'Passé composé'),
    e(`Ils ont enfin ___ ${complement} avant de partir.`, `Наконец перед уходом им удалось ${ru}.`, participle, pastForms, 'При прямом дополнении после глагола причастие с avoir не согласуется с подлежащим.', inf),
  ];
});

const imparfait = verbs.flatMap(([inf, complement, ru, first, plural, polite, , participle]) => {
  const singular = imperfect(plural, 'ais');
  const he = imperfect(plural, 'ait');
  const we = imperfect(plural, 'ions');
  const they = imperfect(plural, 'aient');
  return [
    e(`Quand j’étais plus jeune, ${je(singular).startsWith('J’') ? 'j’___' : 'je ___'} ${complement} presque tous les jours.`, `В юности я имел(а) привычку почти ежедневно ${ru}.`, singular, [first, he, we, 'ai ' + participle], 'Повторявшееся в прошлом действие здесь передаётся imparfait; окончание для je — -ais.', inf),
    e(`À l’époque, nous ___ ${complement} tous les dimanches.`, `В те времена по воскресеньям у нас было принято ${ru}.`, we, [plural, singular, they, 'avons ' + participle], 'Привычка в прошлом требует imparfait; для nous нужно -ions.', inf),
    e(`Le téléphone a sonné au moment où vous ___ ${complement}.`, `Телефон зазвонил, когда вы были заняты тем, чтобы ${ru}.`, imperfect(plural, 'iez'), [polite, singular, we, 'avez ' + participle], 'Звонок прерывает действие, уже шедшее в тот момент. Для фона употребляется imparfait.', inf),
    e(`Quand ils habitaient ici, ils ___ ${complement} chaque semaine.`, `Когда они жили здесь, то каждую неделю имели привычку ${ru}.`, they, [singular, he, we, 'ont ' + participle], 'Imparfait описывает привычку в прошлом. Для ils окончание -aient.', inf),
    e(`Il pleuvait depuis le matin. Finalement, elle ___ ${complement} juste avant de partir.`, `С утра шёл дождь. Наконец перед уходом ей удалось ${ru}.`, 'a ' + participle, [he, 'avait ' + participle, 'a ' + inf], 'Дождь — фон в imparfait. Одиночное завершившееся действие передано passé composé.', inf),
  ];
});

const future = verbs.flatMap(([inf, complement, ru, first, plural, , third, , futureBase]) => {
  const stem = /re$/.test(futureBase) ? futureBase.slice(0, -1) : futureBase;
  return [
    e(`J’ai tout prévu : je vais ___ ${complement} ce soir.`, `Я всё спланировал(а): сегодня вечером собираюсь ${ru}.`, inf, [first, plural, third], 'После aller в конструкции futur proche ставят инфинитив.', 'Futur proche'),
    e(`Dans quelques minutes, nous ___ ${inf} ${complement}.`, `Через несколько минут мы собираемся ${ru}.`, 'allons', ['allez', 'vont', 'va'], 'Для nous форма aller — allons, за ней идёт инфинитив.', 'Futur proche'),
    e(`C’est promis : demain, je ___ ${complement}.`, `Обещаю: завтра я буду ${ru}.`, stem + 'ai', [stem + 'as', stem + 'a', stem + 'ons'], 'С je в futur simple используют окончание -ai.', inf + ' · Futur simple'),
    e(`Nous ___ ${complement} dès que nous serons libres.`, `Мы будем ${ru}, как только освободимся.`, stem + 'ons', [stem + 'ez', stem + 'ont', stem + 'a'], 'С nous в futur simple используют окончание -ons.', inf + ' · Futur simple'),
    e(`L’année prochaine, ils ___ ${complement} plus souvent.`, `В следующем году они будут чаще ${ru}.`, stem + 'ont', [stem + 'ons', stem + 'ez', stem + 'a'], 'С ils в futur simple используют окончание -ont.', inf + ' · Futur simple'),
  ];
});
const people = rows(`
collègue|voisin|collègues|коллегу|соседа|коллег
guide|chauffeur|guides|гида|водителя|гидов
journaliste|rédacteur|journalistes|журналиста|редактора|журналистов
artiste|photographe|artistes|художника|фотографа|художников
chanteuse|musicien|chanteuses|певицу|музыканта|певиц
vendeuse|caissier|vendeuses|продавщицу|кассира|продавщиц
directrice|responsable|directrices|директрису|руководителя|директрис
actrice|metteur en scène|actrices|актрису|режиссёра|актрис
professeure|étudiant|professeures|преподавательницу|студента|преподавательниц
danseuse|chorégraphe|danseuses|танцовщицу|хореографа|танцовщиц
infirmière|médecin|infirmières|медсестру|врача|медсестёр
traductrice|interprète|traductrices|переводчицу|устного переводчика|переводчиц
cuisinière|serveur|cuisinières|повариху|официанта|поварих
secrétaire|assistant|secrétaires|секретаря|помощника|секретарей
sage-femme|pédiatre|sages-femmes|акушерку|педиатра|акушерок
architecte|ingénieur|architectes|архитектора|инженера|архитекторов
chercheuse|technicien|chercheuses|исследовательницу|лаборанта|исследовательниц
réceptionniste|gardien|réceptionnistes|администратора|охранника|администраторов
organisatrice|participant|organisatrices|организаторку|участника|организаторок
`);

const objectPronouns = people.flatMap(([f, m, plur, ruF, ruM, ruPlur], index) => {
  const [noun, , , ruNoun] = nouns[index];
  const feminineReference = /^[aeioué]/i.test(f) ? 'l’' + f : 'la ' + f;
  const forms = ['le', 'la', 'les', 'lui', 'leur'];
  return [
    e(`Tu connais ${feminineReference} ? Oui, je ___ connais.`, `Ты знаешь ${ruF}? Да, я её знаю.`, 'la', forms, 'Connaître употребляется с прямым дополнением. Перед согласной для женского рода используется la.'),
    e(`Tu as parlé de ${/^[aeioué]/i.test(m) ? 'cet' : 'ce'} ${m} ? Je voudrais ___ rencontrer.`, `Ты говорил(а) про своего знакомого, ${ruM}? Я хотел(а) бы его встретить.`, 'le', forms, 'Rencontrer употребляется без предлога; прямое дополнение мужского рода заменяется на le.'),
    e(`Les ${plur} sont là. Nous allons ___ remercier.`, `Они уже здесь. Мы поблагодарим всех: ${ruPlur}.`, 'les', forms, 'Прямое дополнение во множественном числе заменяет les.'),
    e(`J’ai promis une réponse à ${feminineReference}. Je vais ___ expliquer la situation.`, `Я обещал(а) ответить этому человеку и теперь объясню ей ситуацию.`, 'lui', forms, 'Expliquer quelque chose à quelqu’un. Для одного адресата используется lui независимо от рода.'),
    e(`Les ${plur} attendent. Je vais ___ montrer le contenu du sac, notamment ${definite(nouns[index][2])}${definite(nouns[index][2]).endsWith('’') ? '' : ' '}${noun}.`, `Нас ждут. Я покажу им содержимое сумки, в том числе ${ruNoun}.`, 'leur', forms, 'Montrer quelque chose à des personnes. Косвенное дополнение во множественном числе заменяется на leur.'),
  ];
});

const toPlace = gender => gender === 'm' ? 'au' : gender === 'f' ? 'à la' : 'à l’';
const fromPlace = gender => gender === 'm' ? 'du' : gender === 'f' ? 'de la' : 'de l’';
const toForms = ['au', 'à la', 'à l’', 'aux'];
const fromForms = ['du', 'de la', 'de l’', 'des'];
const prepositions = places.flatMap(([noun, plural, gender, ruTo, ruFrom, ruPlace], index) => {
  const [f] = people[index];
  return [
    e(`Demain, nous irons ${articleGap(toPlace(gender))}${noun}.`, `Завтра мы пойдём ${ruTo}.`, toPlace(gender), toForms, 'À с le сливается в au; формы à la и à l’ сохраняются.', 'À + article défini'),
    e(`Elle revient tout juste ${articleGap(fromPlace(gender))}${noun}.`, `Она только что вернулась ${ruFrom}.`, fromPlace(gender), fromForms, 'У исходной точки используется de. De и le образуют du.', 'De + article défini'),
    e(`Cette association propose un accès ___ ${plural} de la ville.`, `Это объединение предлагает доступ к городским учреждениям одного типа: ${ruPlace} и подобным.`, 'aux', toForms, 'À + les даёт aux перед существительным во множественном числе.', 'À + article défini'),
    e(`Le règlement ___ ${plural} de la région a changé.`, `Правила для таких мест в регионе изменились. Речь о местах типа «${ruPlace}».`, 'des', fromForms, 'De + les даёт des. Здесь des связывает règlement и учреждения, к которым применяются правила.', 'De + article défini'),
    e(`Après notre passage ${articleGap(toPlace(gender))}${noun}, nous irons chez ${/^[aeioué]/i.test(f) ? 'l’' + f : 'la ' + f}.`, `Побывав в этом месте, мы затем пойдём к нашей знакомой.`, toPlace(gender), toForms, 'Passage à + le, la или l’ указывает место посещения. Chez во второй части указывает на человека.'),
  ];
});

const relative = nouns.flatMap(([noun, , gender, ru], index) => {
  const [place, , placeGender, , , ruPlace] = places[index];
  const article = definite(gender);
  const group = article + (article.endsWith('’') ? '' : ' ') + noun;
  const placeArticle = definite(placeGender);
  const namedPlace = placeArticle + (placeArticle.endsWith('’') ? '' : ' ') + place;
  const rel = ['qui', 'que', 'dont', 'où', 'qu’'];
  return [
    e(`Voici ${group} ___ se trouve près de la fenêtre.`, `Посмотри на ${ru}. Этот предмет находится у окна.`, 'qui', rel, 'Qui выполняет роль подлежащего при se trouve.'),
    e(`Montre-moi ${group} ___ tu viens de trouver.`, `Покажи ${ru}. Ты только что нашёл или нашла этот предмет.`, 'que', rel, 'Que заменяет прямое дополнение при trouver; подлежащее придаточного — tu.'),
    e(`Voilà ${group} ___ j’ai besoin pour demain.`, `Посмотри на ${ru}. Это понадобится мне завтра.`, 'dont', rel, 'Avoir besoin de требует de. Относительное местоимение dont уже включает этот предлог.'),
    e(`C’est ${namedPlace} ___ nous nous sommes rencontrés la première fois.`, `Это место нашей первой встречи: ${ruPlace}.`, 'où', rel, 'Относительное où обозначает место, в котором произошло действие.'),
    e(`C’est ${group} ___on m’a demandé de ranger.`, `Посмотри на ${ru}. Меня попросили убрать этот предмет на место.`, 'qu’', rel, 'Перед гласной в on прямое относительное местоимение que сокращается до qu’.'),
  ];
});

export const frenchVariants = {
  articles, present, agreement, questions, compose: past, imparfait, future, pronouns: objectPronouns,
  prepositions, relative,
};
