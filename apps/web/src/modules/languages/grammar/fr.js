import { grammarTopic } from '../grammarTopics.js';
import { expandTopics } from './variants.js';
import { frenchVariants } from './frVariants.js';

export default expandTopics([
  grammarTopic("articles", "Артикли и род", [
    {
      heading: "Первое упоминание",
      explanation: "Если собеседник ещё не знает, о чём речь, выберите un для мужского рода, une для женского или des для множественного числа.",
      example: ["J’ai trouvé ", "une", " clé."],
      translation: "Я нашёл ключ.",
    },
    {
      heading: "Уже знакомый предмет",
      explanation: "Для конкретного предмета нужны le, la или les. Перед гласной и немым h артикли le и la сокращаются до l’.",
      example: ["", "La", " clé est sur la table."],
      translation: "Ключ лежит на столе.",
    },
    {
      heading: "Часть целого",
      explanation: "Если не уточняете количество, используйте du, de la или de l’. Перед гласной в eau подходит de l’.",
      example: ["Tu veux ", "de l’", "eau ?"],
      translation: "Хочешь воды?",
    },
  ], [
      ["Je cherche ___ boulangerie, n’importe laquelle.","Я ищу какую-нибудь булочную.","une","un | des | du","Boulangerie — существительное женского рода. Речь о любой булочной."],
      ["Voici ta photo. ___ photo est très belle.","Вот твоя фотография. Фотография очень красивая.","La","Le | Les | Du","Предмет уже назван, нужен определённый артикль женского рода."],
      ["___hôtel de la gare est complet.","В гостинице у вокзала нет мест.","L’","Le | La | Les","У hôtel немое h. Определённый артикль сокращается до l’."],
      ["Je bois ___eau après le sport.","Я пью воду после спорта.","de l’","du | de la | des","Для неопределённого количества воды нужен de l’, потому что eau начинается с гласной."],
      ["Elle achète ___ pain tous les matins.","Она покупает хлеб каждое утро.","du","de la | de l’ | une","Pain мужского рода. Du обозначает количество без уточнения."],
  ]),
  grammarTopic("present", "Настоящее время", [
    {
      heading: "Обычные глаголы на -er",
      explanation: "Уберите -er и добавьте окончание по лицу. У parler формы je parle, tu parles, il parle, nous parlons, vous parlez и ils parlent.",
      example: ["Nous ", "parlons", " deux langues."],
      translation: "Мы говорим на двух языках.",
    },
    {
      heading: "Особые формы",
      explanation: "У être, avoir и aller свои формы. Например, с nous употребляются sommes, avons и allons. Сначала определите, кто совершает действие.",
      example: ["Nous ", "allons", " au cinéma."],
      translation: "Мы идём в кино.",
    },
  ], [
      ["Nous ___ en français au travail.","Мы говорим по-французски на работе.","parlons","parlez | parlent | parle","Для nous у parler окончание -ons."],
      ["Vous ___ un ticket ?","У вас есть билет?","avez","avons | ont | as","Vous употребляется с формой avez."],
      ["Ils ___ à la gare aujourd’hui.","Они сегодня едут на вокзал.","vont","va | allons | allez","Vont — форма aller для ils и elles."],
      ["Je ___ à la maison.","Я дома.","suis","es | sommes | sont","Suis — форма être для je."],
      ["Tu ___ ton sac avant de partir.","Ты собираешь сумку перед уходом.","prépares","préparez | préparons | préparent","У правильного глагола на -er с tu окончание -es."],
  ]),
  grammarTopic("agreement", "Прилагательные", [
    {
      heading: "Род существительного",
      explanation: "У многих прилагательных к форме мужского рода добавляется -e. Сравните un sac vert и une veste verte.",
      example: ["Elle porte une veste ", "verte", "."],
      translation: "На ней зелёная куртка.",
    },
    {
      heading: "Число",
      explanation: "Во множественном числе обычно добавляется -s. Если существительное женского рода, сохраняйте и окончание -e.",
      example: ["Elle porte des chaussures ", "vertes", "."],
      translation: "На ней зелёные туфли.",
    },
  ], [
      ["C’est une robe ___.","Это зелёное платье.","verte","vert | verts | vertes","Robe — женский род, единственное число."],
      ["Voilà deux ___ maisons.","Вот два маленьких дома.","petites","petit | petite | petits","Maisons — женский род, множественное число."],
      ["Nous avons des sacs ___.","У нас чёрные сумки.","noirs","noir | noire | noires","Sacs — мужской род, множественное число."],
      ["C’est une ___ idée.","Это хорошая идея.","bonne","bon | bons | bonnes","Женская форма bon — bonne."],
      ["C’est un ___ appartement.","Это красивая квартира.","bel","beau | belle | beaux","Перед гласной в мужском роде beau принимает форму bel."],
  ]),
  grammarTopic("questions", "Вопросы и отрицание", [
    {
      heading: "Вопрос без перестановки слов",
      explanation: "Начните с est-ce que и сохраните прямой порядок слов. Перед гласной que сокращается до qu’.",
      example: ["", "Est-ce que", " tu aimes le thé ?"],
      translation: "Ты любишь чай?",
    },
    {
      heading: "Отрицание",
      explanation: "В письменной речи поставьте ne перед личной формой глагола, а pas после неё. Перед гласной или немым h используйте n’.",
      example: ["Je ", "n’aime pas", " le thé."],
      translation: "Я не люблю чай.",
    },
  ], [
      ["___ tu travailles demain ?","Ты завтра работаешь?","Est-ce que","Qui | Quel | Pourquoi","Est-ce que позволяет задать вопрос с ответом «да» или «нет»."],
      ["___ habites-tu ? — À Lyon.","Где ты живёшь? — В Лионе.","Où","Quand | Combien | Qui","Название города отвечает на вопрос о месте."],
      ["Je ___ comprends pas cette phrase.","Я не понимаю эту фразу.","ne","n’ | de | pas","Comprends начинается с согласной, поэтому нужно ne."],
      ["Elle ___a pas de vélo.","У неё нет велосипеда.","n’","ne | ni | le","Перед a пишется n’. После отрицания un vélo обычно превращается в de vélo."],
      ["Il ne vient ___ le lundi.","По понедельникам он не приходит.","pas","que | rien | de","В обычном отрицании используются ne и pas."],
  ]),
  grammarTopic("compose", "Составное прошедшее время", [
    {
      heading: "С глаголом avoir",
      explanation: "Для завершённого события возьмите форму avoir в настоящем времени и причастие. У глаголов на -er окончание обычно меняется на -é.",
      example: ["Nous ", "avons acheté", " du pain."],
      translation: "Мы купили хлеб.",
    },
    {
      heading: "С глаголом être",
      explanation: "С рядом глаголов, в том числе aller и arriver, нужен être. У этих глаголов причастие согласуется с подлежащим в роде и числе.",
      example: ["Elles ", "sont arrivées", " hier."],
      translation: "Они приехали вчера.",
    },
  ], [
      ["Hier, j’___ regardé ce film.","Вчера я посмотрел этот фильм.","ai","suis | as | avons","Regarder образует passé composé с avoir. Для je нужна форма ai."],
      ["Marie ___ arrivée à huit heures.","Мари приехала в восемь часов.","est","a | ont | sommes","Arriver образует passé composé с être."],
      ["Nous avons ___ une décision.","Мы приняли решение.","pris","prendre | prenons | prend","Прошедшее причастие prendre — pris."],
      ["Elles sont ___ tôt.","Они ушли рано.","parties","parti | partie | partis","Partir употребляется с être, поэтому требуется женский род и множественное число."],
      ["Vous ___ fini le travail ?","Вы закончили работу?","avez","êtes | avons | sont","Finir образует прошедшее время с avoir."],
  ]),
  grammarTopic("imparfait", "Незавершённое прошедшее время", [
    {
      heading: "Привычка или фон",
      explanation: "Для повторявшегося действия используйте imparfait. Обычно от формы nous убирают -ons и добавляют -ais, -ais, -ait, -ions, -iez или -aient.",
      example: ["Chaque été, nous ", "allions", " à la mer."],
      translation: "Каждое лето мы ездили на море.",
    },
    {
      heading: "Отдельное событие",
      explanation: "Passé composé показывает, что случилось на этом фоне. Здесь дождь уже шёл, когда приехал автобус.",
      example: ["Il pleuvait quand le bus ", "est arrivé", "."],
      translation: "Когда приехал автобус, шёл дождь.",
    },
  ], [
      ["Enfant, je ___ au parc tous les jours.","В детстве я каждый день играл в парке.","jouais","jouions | jouait | jouerai","Привычка в прошлом требует imparfait. Для je у jouer форма jouais."],
      ["Il ___ froid quand nous sommes sortis.","Было холодно, когда мы вышли.","faisait","faisaient | faisons | feront","Погода — фон событий. Il fait в imparfait превращается в il faisait."],
      ["Tout à coup, la lumière s’___ éteinte.","Вдруг свет погас.","est","a | ont | sommes","Внезапное завершённое событие выражено passé composé. S’éteindre здесь требует être."],
      ["À cette époque, nous ___ près de la mer.","В то время мы жили у моря.","habitions","habitiez | habitaient | habitons","Описание ситуации в прошлом требует imparfait, для nous это habitions."],
      ["Pendant que je lisais, le téléphone a ___.","Пока я читал, телефон зазвонил.","sonné","sonnait | sonne | sonner","Звонок — отдельное событие. После a ставится причастие sonné."],
  ]),
  grammarTopic("future", "Ближайшее и простое будущее", [
    {
      heading: "Намерение",
      explanation: "Futur proche строится из формы aller в настоящем времени и инфинитива. Изменяется только aller.",
      example: ["Je ", "vais appeler", " Léa ce soir."],
      translation: "Я собираюсь позвонить Леа сегодня вечером.",
    },
    {
      heading: "Будущее время",
      explanation: "В futur simple к основе добавьте -ai, -as, -a, -ons, -ez или -ont. У être основа ser-, у avoir основа aur-.",
      example: ["Demain, nous ", "aurons", " plus de temps."],
      translation: "Завтра у нас будет больше времени.",
    },
  ], [
      ["Je ___ prendre le bus dans cinq minutes.","Через пять минут я поеду на автобусе.","vais","vas | va | vont","С je ближайшее будущее начинается с vais."],
      ["Nous allons ___ à la maison.","Мы собираемся поесть дома.","manger","mangeons | mangé | mangera","После allons нужен инфинитив."],
      ["Un jour, tu ___ la réponse.","Однажды ты узнаешь ответ.","sauras","saurez | sauront | saurai","В futur simple savoir имеет основу saur- и окончание -as для tu."],
      ["L’année prochaine, elle ___ à Paris.","В следующем году она будет в Париже.","sera","serai | seront | serez","Futur simple от être с elle — sera."],
      ["Plus tard, ils ___ plus de temps.","Позже у них будет больше времени.","auront","aura | aurons | aurez","Avoir с ils в futur simple — auront."],
  ]),
  grammarTopic("pronouns", "Местоимения прямого и косвенного дополнения", [
    {
      heading: "Кого или что",
      explanation: "Прямое дополнение заменяют местоимениями le, la и les. Поставьте местоимение перед личной формой глагола. Здесь la заменяет Marie.",
      example: ["Tu connais Marie ? Oui, je ", "la", " connais."],
      translation: "Ты знаешь Мари? Да, я её знаю.",
    },
    {
      heading: "Кому",
      explanation: "Если глагол требует à перед именем адресата, как écrire à, для одного человека подойдёт lui, для нескольких leur.",
      example: ["Mes parents habitent loin. Je ", "leur", " écris souvent."],
      translation: "Мои родители живут далеко. Я часто им пишу.",
    },
  ], [
      ["Tu connais Paul ? Oui, je ___ connais.","Ты знаешь Поля? Да, я его знаю.","le","lui | leur | la","Connaître требует прямого дополнения. Paul заменяется на le."],
      ["Tu parles à Anna ? Oui, je ___ parle.","Ты говоришь с Анной? Да, я с ней говорю.","lui","la | le | leur","Parler à une personne требует косвенного местоимения lui."],
      ["Je vois les enfants. Je ___ vois.","Я вижу детей. Я их вижу.","les","le | leur | lui","Les заменяет прямое дополнение во множественном числе."],
      ["Il écrit à ses parents. Il ___ écrit.","Он пишет родителям. Он пишет им.","leur","les | la | lui","Écrire à требует косвенного дополнения. Для нескольких адресатов используется leur."],
      ["Tu as la clé ? Oui, je ___ai.","У тебя есть ключ? Да, он у меня.","l’","le | lui | leur","La становится l’ перед гласной в ai."],
  ]),
  grammarTopic("prepositions", "Предлоги и стяжение артиклей", [
    {
      heading: "Куда",
      explanation: "Предлог à сливается с le в au, с les в aux. Перед la или l’ слияния нет. С городами обычно употребляют à, со странами женского рода en.",
      example: ["Nous allons ", "au", " marché."],
      translation: "Мы идём на рынок.",
    },
    {
      heading: "Откуда",
      explanation: "Предлог de вместе с le превращается в du, а вместе с les в des. Сравните направление au marché и возвращение du marché.",
      example: ["Nous revenons ", "du", " marché."],
      translation: "Мы возвращаемся с рынка.",
    },
  ], [
      ["Nous allons ___ cinéma ce soir.","Сегодня вечером мы идём в кино.","au","à le | aux | du","À + le образует au. Cinéma мужского рода."],
      ["Elle revient ___ marché.","Она возвращается с рынка.","du","de le | au | des","De + le образует du."],
      ["Il habite ___ Lyon.","Он живёт в Лионе.","à","au | aux | du","С названием Lyon употребляется à."],
      ["Nous partons ___ Italie demain.","Завтра мы уезжаем в Италию.","en","à le | aux | du","Для направления в Italie нужен en."],
      ["Ils voyagent ___ États-Unis.","Они едут в США.","aux","au | en | des","С названием États-Unis во множественном числе à + les даёт aux."],
  ]),
  grammarTopic("relative", "Относительные местоимения", [
    {
      heading: "Кто совершает действие",
      explanation: "Если заменяемое слово само выполняет действие, выбирайте qui. Здесь именно женщина говорит.",
      example: ["La femme ", "qui", " parle est ma sœur."],
      translation: "Женщина, которая говорит, моя сестра.",
    },
    {
      heading: "На кого направлено действие",
      explanation: "Для прямого дополнения выберите que. В придаточной части уже есть своё подлежащее, здесь это tu.",
      example: ["La femme ", "que", " tu vois est ma sœur."],
      translation: "Женщина, которую ты видишь, моя сестра.",
    },
    {
      heading: "Место или время",
      explanation: "Où связывает описание с местом или моментом. Так можно уточнить, где или когда что-то произошло.",
      example: ["Voici le café ", "où", " nous avons déjeuné."],
      translation: "Вот кафе, где мы обедали.",
    },
    {
      heading: "Дополнение с de",
      explanation: "Если исходный глагол требует de, используйте dont. В этом примере исходное сочетание parler de ce livre означает «говорить об этой книге».",
      example: ["C’est le livre ", "dont", " je parle."],
      translation: "Это книга, о которой я говорю.",
    },
  ], [
      ["Voici la personne ___ organise le concert.","Вот человек, который организует концерт.","qui","que | dont | où","После пропуска сразу идёт глагол organise. Qui выполняет роль подлежащего."],
      ["C’est le livre ___ tu cherches.","Это книга, которую ты ищешь.","que","qui | où | dont","Tu — подлежащее. Искать что? Le livre — прямое дополнение."],
      ["C’est le café ___ nous nous retrouvons.","Это кафе, где мы встречаемся.","où","que | dont | qui","Où относится к месту встречи."],
      ["C’est le projet ___ elle parle.","Это проект, о котором она говорит.","dont","que | qui | où","On parle de quelque chose. Dont заменяет оборот с de."],
      ["Le jour ___ je suis arrivé, il pleuvait.","В день, когда я приехал, шёл дождь.","où","que | dont | qui","Le jour où обозначает момент, когда что-то случилось."],
  ]),
], frenchVariants);
