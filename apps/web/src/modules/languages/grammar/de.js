import { grammarTopic } from '../grammarTopics.js';

export default [
  grammarTopic("articles", "Артикли и род", [
    {
      heading: "Новый предмет",
      explanation: "В именительном падеже используйте ein для мужского и среднего рода и eine для женского. Во множественном числе неопределённого артикля нет.",
      example: ["Vor dem Haus steht ", "ein", " Fahrrad."],
      translation: "Перед домом стоит велосипед.",
    },
    {
      heading: "Знакомый предмет",
      explanation: "Для конкретного предмета выберите der, die или das по роду. Во множественном числе во всех трёх родах используется die.",
      example: ["", "Das", " Fahrrad gehört meiner Schwester."],
      translation: "Велосипед принадлежит моей сестре.",
    },
  ], [
      ["___ Frau wartet vor dem Haus.","Женщина ждёт перед домом.","Die","Der | Das | Den","Frau женского рода, именительный падеж."],
      ["___ Kind spielt im Garten.","Ребёнок играет в саду.","Das","Der | Dem | Den","Kind среднего рода. Подлежащему нужен именительный."],
      ["Dort steht ___ Tisch.","Там стоит какой-то стол.","ein","eine | einen | einem","Tisch мужского рода, здесь это подлежащее и предмет вводится впервые."],
      ["___ Bücher liegen auf dem Tisch.","Книги лежат на столе.","Die","Der | Das | Dem","У определённого артикля в именительном множественного числа форма die."],
      ["Das ist ___ gute Idee.","Это хорошая идея.","eine","ein | einem | einen","Idee женского рода, в этой конструкции нужен именительный."],
  ]),
  grammarTopic("present", "Настоящее время и модальные глаголы", [
    {
      heading: "Кто выполняет действие",
      explanation: "У правильных глаголов окончание зависит от лица и числа. Сравните ich lerne, du lernst, er lernt и wir lernen.",
      example: ["Meine Schwester ", "lernt", " Deutsch."],
      translation: "Моя сестра учит немецкий.",
    },
    {
      heading: "Что можно или нужно сделать",
      explanation: "При глаголах können, müssen и wollen меняется модальный глагол. Инфинитив смыслового глагола обычно занимает последнее место.",
      example: ["Heute ", "muss", " ich länger arbeiten."],
      translation: "Сегодня мне нужно работать дольше.",
    },
  ], [
      ["Ich ___ heute zu Hause.","Я сегодня дома.","bin","bist | sind | seid","Для ich личная форма sein — bin."],
      ["Du ___ morgen arbeiten.","Ты должен завтра работать.","musst","muss | müssen | müsst","Для du форма müssen — musst."],
      ["Wir können gut ___.","Мы умеем хорошо плавать.","schwimmen","schwimmt | schwimme | geschwommen","После können нужен инфинитив."],
      ["___ ihr heute Zeit?","У вас сегодня есть время?","Habt","Hast | Habe | Hat","При подлежащем ihr используется habt."],
      ["Er ___ jeden Tag mit dem Bus.","Он каждый день ездит на автобусе.","fährt","fahren | fahrst | fahre","У fahren гласная меняется в третьем лице единственного числа: fährt."],
  ]),
  grammarTopic("word-order", "Порядок слов и отделяемые приставки", [
    {
      heading: "Сообщение",
      explanation: "В главном повествовательном предложении личная форма глагола стоит на втором месте. Первое место может занять целая группа слов, например указание времени.",
      example: ["Am Montag ", "fahre", " ich nach Berlin."],
      translation: "В понедельник я еду в Берлин.",
    },
    {
      heading: "Вопрос без вопросительного слова",
      explanation: "Чтобы задать вопрос с ответом «да» или «нет», перенесите личную форму глагола на первое место.",
      example: ["", "Fährst", " du am Montag nach Berlin?"],
      translation: "Ты едешь в Берлин в понедельник?",
    },
    {
      heading: "Отделяемая приставка",
      explanation: "У глагола anrufen в простом главном предложении изменяется часть rufen. Приставка an перемещается в конец.",
      example: ["Ich rufe dich morgen ", "an", "."],
      translation: "Я позвоню тебе завтра.",
    },
  ], [
      ["Morgen ___ ich zu Hause.","Завтра я останусь дома.","bleibe","bleiben | bleibst | geblieben","Morgen занимает первую позицию, а bleibe — вторую."],
      ["Ich stehe um sieben Uhr ___.","Я встаю в семь часов.","auf","an | ein | aus","Глагол «вставать» — aufstehen. Приставка auf отделяется."],
      ["___ du morgen mit?","Ты завтра пойдёшь с нами?","Kommst","Komme | Kommen | Kommt","Вопрос начинается с личной формы. Для du подходит kommst, а mit находится в конце."],
      ["Sie ruft ihre Mutter ___.","Она звонит маме.","an","auf | aus | zu","Звонить — anrufen. В главном предложении отделяется an."],
      ["Heute ___ der Unterricht früher.","Сегодня урок начинается раньше.","beginnt","beginnen | beginnst | beginne","Личная форма на второй позиции согласуется с der Unterricht."],
  ]),
  grammarTopic("cases", "Akkusativ и Dativ", [
    {
      heading: "На кого направлено действие",
      explanation: "Прямое дополнение часто требует Akkusativ. В мужском роде der превращается в den. У die и das в этом падеже форма не меняется.",
      example: ["Ich sehe ", "den", " Lehrer."],
      translation: "Я вижу учителя.",
    },
    {
      heading: "Кому адресовано действие",
      explanation: "Получатель обычно стоит в Dativ. Этого же падежа требует helfen. Сравните den Lehrer в первом примере и dem Lehrer здесь.",
      example: ["Ich helfe ", "dem", " Lehrer."],
      translation: "Я помогаю учителю.",
    },
  ], [
      ["Ich sehe ___ Hund im Hof.","Я вижу собаку во дворе.","den","der | dem | des","Hund — прямое дополнение мужского рода, нужен den."],
      ["Sie hilft ___ Bruder.","Она помогает брату.","dem","den | der | des","Helfen требует Dativ."],
      ["Wir geben ___ Kind ein Buch.","Мы даём ребёнку книгу.","dem","den | die | das","Ребёнок — адресат. Dativ среднего рода имеет артикль dem."],
      ["Er kauft ___ neuen Mantel.","Он покупает новое пальто.","einen","ein | einem | eines","Mantel — мужской род, прямое дополнение. Неопределённый артикль — einen."],
      ["Ich komme mit ___ Bus.","Я приеду на автобусе.","dem","den | der | das","После mit требуется Dativ."],
  ]),
  grammarTopic("prepositions", "Предлоги места и направления", [
    {
      heading: "Где находится предмет",
      explanation: "После in, an, auf и других предлогов двойного управления для обозначения места используйте Dativ. Задайте вопрос wo? («где?»).",
      example: ["Das Buch liegt ", "auf dem Tisch", "."],
      translation: "Книга лежит на столе.",
    },
    {
      heading: "Куда перемещают предмет",
      explanation: "Если после того же предлога названо место назначения, используйте Akkusativ. Здесь подходит вопрос wohin? («куда?»).",
      example: ["Ich lege das Buch ", "auf den Tisch", "."],
      translation: "Я кладу книгу на стол.",
    },
  ], [
      ["Das Buch liegt auf ___ Tisch.","Книга лежит на столе.","dem","den | der | des","Книга находится на столе, поэтому Dativ."],
      ["Ich lege das Buch auf ___ Tisch.","Я кладу книгу на стол.","den","dem | der | des","Книга перемещается на стол, поэтому Akkusativ."],
      ["Wir sind in ___ Küche.","Мы на кухне.","der","die | dem | den","Küche женского рода. Местонахождение требует Dativ — der."],
      ["Wir gehen in ___ Küche.","Мы идём на кухню.","die","der | dem | den","Указана цель движения, поэтому Akkusativ — die."],
      ["Er hängt das Bild an ___ Wand.","Он вешает картину на стену.","die","der | dem | das","Картина помещается на стену. Wand женского рода, Akkusativ — die."],
  ]),
  grammarTopic("perfect", "Разговорное прошедшее · Perfekt", [
    {
      heading: "С глаголом haben",
      explanation: "Для большинства глаголов возьмите форму haben и поставьте Partizip II в конец. У отделяемого глагола einkaufen часть ge появляется после приставки.",
      example: ["Wir haben gestern ", "eingekauft", "."],
      translation: "Вчера мы сделали покупки.",
    },
    {
      heading: "С глаголом sein",
      explanation: "Если человек переходит из одного места в другое или меняет состояние, часто нужен sein. Согласуйте его с подлежащим и добавьте Partizip II.",
      example: ["Wir ", "sind", " nach Hause gefahren."],
      translation: "Мы поехали домой.",
    },
  ], [
      ["Ich ___ gestern viel gearbeitet.","Вчера я много работал.","habe","bin | hast | haben","Arbeiten образует Perfekt с haben."],
      ["Wir ___ nach Berlin gefahren.","Мы поехали в Берлин.","sind","haben | seid | ist","Направленное перемещение с fahren требует sein."],
      ["Sie hat ihre Freundin ___.","Она позвонила подруге.","angerufen","geanrufen | anrufen | ruft","У anrufen причастие — angerufen."],
      ["Er ist um sechs Uhr ___.","Он встал в шесть часов.","aufgestanden","geaufstanden | aufstehen | aufsteht","От aufstehen образуется aufgestanden."],
      ["Habt ihr den Film ___?","Вы посмотрели фильм?","gesehen","gesehen seid | sehen | seht","Partizip II от sehen — gesehen."],
  ]),
  grammarTopic("negation", "Отрицание с nicht и kein", [
    {
      heading: "Когда нужно kein",
      explanation: "Если вы отрицаете существительное с неопределённым артиклем или без него, используйте kein. Его окончание зависит от рода, числа и падежа.",
      example: ["Ich habe ", "keine", " Zeit."],
      translation: "У меня нет времени.",
    },
    {
      heading: "Когда нужно nicht",
      explanation: "Для отрицания действия или качества используйте nicht. Если отрицаете конкретный признак, поставьте nicht прямо перед ним.",
      example: ["Der Kaffee ist ", "nicht", " heiß."],
      translation: "Кофе не горячий.",
    },
  ], [
      ["Ich habe ___ Auto.","У меня нет машины.","kein","keine | keinen | nicht","Auto среднего рода. Akkusativ среднего рода — kein."],
      ["Sie trinkt ___ Milch.","Она не пьёт молоко.","keine","kein | keinen | keiner","Milch женского рода. Отрицательное дополнение — keine Milch."],
      ["Das Wetter ist heute ___ gut.","Сегодня погода не очень хорошая.","nicht","kein | keine | keinen","Отрицание прилагательного требует nicht."],
      ["Wir kaufen ___ Käse.","Мы не покупаем сыр.","keinen","kein | keine | keinem","Käse мужского рода и является прямым дополнением, поэтому keinen."],
      ["Ich wohne ___ in Berlin.","Я живу не в Берлине.","nicht","kein | keines | keine","Nicht отрицает указание места in Berlin."],
  ]),
  grammarTopic("clauses", "Придаточные с weil, dass и wenn", [
    {
      heading: "Причина с weil",
      explanation: "Weil отвечает на вопрос «почему?». В придаточном предложении перенесите личную форму глагола в конец.",
      example: ["Ich bleibe zu Hause, weil ich krank ", "bin", "."],
      translation: "Я остаюсь дома, потому что болею.",
    },
    {
      heading: "Содержание с dass",
      explanation: "После dass расскажите, что именно вы знаете, думаете или слышали. Личная форма глагола тоже занимает последнее место.",
      example: ["Ich weiß, dass du heute ", "arbeitest", "."],
      translation: "Я знаю, что ты сегодня работаешь.",
    },
    {
      heading: "Условие с wenn",
      explanation: "Если придаточная часть с wenn идёт первой, сразу после запятой поставьте личную форму глагола главного предложения.",
      example: ["Wenn ich Zeit habe, ", "komme", " ich mit."],
      translation: "Если у меня будет время, я пойду с вами.",
    },
  ], [
      ["Ich bleibe zu Hause, ___ ich krank bin.","Я остаюсь дома, потому что болею.","weil","dass | oder | aber","Weil вводит причину."],
      ["Ich weiß, ___ der Zug pünktlich ist.","Я знаю, что поезд идёт по расписанию.","dass","weil | oder | aber","Dass вводит содержание того, что я знаю."],
      ["___ es regnet, bleiben wir zu Hause.","Если пойдёт дождь, мы останемся дома.","Wenn","Dass | Denn | Aber","Wenn вводит условие и отправляет личный глагол в конец придаточного."],
      ["Ich komme später, weil ich arbeiten ___.","Я приду позже, потому что должен работать.","muss","müssen | musst | müsst","Для ich нужна форма muss, а после weil она стоит в конце."],
      ["Sie sagt, dass sie morgen ___.","Она говорит, что придёт завтра.","kommt","komme ich | kommen sie | kommen","Личная форма для sie в единственном числе — kommt. Она завершает придаточное."],
  ]),
];
