import { grammarTopic } from '../grammarTopics.js';

export default [
  grammarTopic("articles", "Артикли, род и число", [
    {
      heading: "Новое упоминание",
      explanation: "Если предмет появляется в разговоре впервые, выберите un или una по роду существительного. Во множественном числе используются unos и unas.",
      example: ["He comprado ", "una", " lámpara."],
      translation: "Я купил лампу.",
    },
    {
      heading: "Конкретный предмет",
      explanation: "Когда собеседник уже знает, о чём речь, выберите el или la, а во множественном числе los или las. Сравните с первым предложением.",
      example: ["", "La", " lámpara está en mi habitación."],
      translation: "Лампа стоит в моей комнате.",
    },
  ], [
      ["___ mesa de la cocina es grande.","Кухонный стол большой.","La","El | Las | Los","Mesa женского рода, единственного числа."],
      ["Busco ___ farmacia, cualquiera.","Я ищу любую аптеку.","una","un | unos | unas","Farmacia женского рода. Нужен неопределённый артикль единственного числа."],
      ["___ libros que compraste están aquí.","Книги, которые ты купил, здесь.","Los","Las | El | La","Libros — мужской род, множественное число."],
      ["Las ventanas son ___.","Окна белые.","blancas","blanco | blanca | blancos","Ventanas требует женского рода и множественного числа."],
      ["Es un problema ___.","Это серьёзная проблема.","serio","seria | serias | serios","Problema мужского рода, несмотря на -a в конце."],
  ]),
  grammarTopic("ser-estar-hay", "Ser, estar и hay", [
    {
      heading: "Кто это и откуда",
      explanation: "Глагол ser помогает назвать профессию, происхождение или характерную черту. Перед названием страны, откуда человек родом, нужен de.",
      example: ["Ana ", "es", " de México."],
      translation: "Ана из Мексики.",
    },
    {
      heading: "Где находится или как себя чувствует",
      explanation: "Для местоположения людей и предметов, а также для описания состояния используйте estar.",
      example: ["Ana ", "está", " en casa."],
      translation: "Ана дома.",
    },
    {
      heading: "Что есть в этом месте",
      explanation: "Если вы впервые сообщаете о наличии чего-либо, используйте hay. Эта форма не меняется во множественном числе.",
      example: ["En mi calle ", "hay", " dos cafés."],
      translation: "На моей улице есть два кафе.",
    },
  ], [
      ["Mi hermana ___ médica.","Моя сестра врач.","es","está | hay | son","Профессия выражается через ser."],
      ["La estación ___ cerca de aquí.","Вокзал недалеко отсюда.","está","es | hay | están","Для местонахождения здания используется estar."],
      ["En mi barrio ___ dos parques.","В моём районе есть два парка.","hay","son | está | ha","Чтобы сообщить о существовании парков, используется hay."],
      ["Hoy ___ cansados después del viaje.","Сегодня мы устали после поездки.","estamos","somos | hay | estás","Временное состояние передаётся estar. Для nosotros форма estamos."],
      ["Yo ___ de Perú.","Я из Перу.","soy","estoy | hay | es","Происхождение выражается через ser. Для yo нужна форма soy."],
  ]),
  grammarTopic("present", "Настоящее время", [
    {
      heading: "Как подобрать окончание",
      explanation: "Найдите подлежащее и группу глагола. Для nosotros у hablar окончание -amos, у comer окончание -emos, у vivir окончание -imos.",
      example: ["Nosotros ", "vivimos", " cerca del mar."],
      translation: "Мы живём недалеко от моря.",
    },
    {
      heading: "Когда меняется основа",
      explanation: "У некоторых глаголов под ударением меняется гласная. Сравните quiero и queremos, puedo и podemos.",
      example: ["Hoy no ", "puedo", " salir."],
      translation: "Сегодня я не могу выйти.",
    },
  ], [
      ["Nosotros ___ español todos los días.","Мы каждый день говорим по-испански.","hablamos","hablan | hablo | habláis","У hablar в форме nosotros окончание -amos."],
      ["Yo ___ café por la mañana.","Я пью кофе по утрам.","bebo","bebes | bebe | beben","Bebo — форма beber для yo."],
      ["Ellas ___ en Madrid.","Они живут в Мадриде.","viven","vive | vivimos | vives","Viven — форма vivir для ellas."],
      ["¿Tú ___ venir mañana?","Ты можешь прийти завтра?","puedes","podo | puede | pueden","В форме tú корневая o в poder превращается в ue."],
      ["Mi hermano ___ aprender alemán.","Мой брат хочет выучить немецкий.","quiere","quieres | queremos | quieren","Mi hermano требует третьего лица единственного числа — quiere."],
  ]),
  grammarTopic("pronouns", "Местоимения дополнения и gustar", [
    {
      heading: "Кого или что",
      explanation: "Замените уже названный предмет местоимением lo, la, los или las. Перед личной формой глагола поставьте местоимение того же рода и числа, что и предмет.",
      example: ["¿Y las llaves? ", "Las", " tengo aquí."],
      translation: "А ключи? Они у меня здесь.",
    },
    {
      heading: "Кому",
      explanation: "Когда указываете адресата действия, используйте me, te, le, nos, os или les. Здесь le относится к Ане.",
      example: ["", "Le", " escribo a Ana todos los días."],
      translation: "Я пишу Ане каждый день.",
    },
    {
      heading: "Кому что нравится",
      explanation: "С gustar местоимение показывает, кому нравится, а форма глагола зависит от того, что нравится. Сравните me gusta el libro и me gustan los libros.",
      example: ["Me ", "gustan", " estas canciones."],
      translation: "Мне нравятся эти песни.",
    },
  ], [
      ["¿Has visto mi mochila? Sí, ___ he visto.","Ты видел мой рюкзак? Да, я его видел.","la","lo | los | les","Mochila женского рода. Прямое дополнение заменяется на la."],
      ["A Pablo ___ gustan los gatos.","Пабло нравятся кошки.","le","lo | la | les","Пабло — тот, кому они нравятся. Нужна форма le."],
      ["Me ___ estas canciones.","Мне нравятся эти песни.","gustan","gusta | gusto | gustas","Canciones во множественном числе, поэтому gustan."],
      ["Nos ___ viajar en tren.","Нам нравится ездить поездом.","gusta","gustan | gustamos | gustáis","Инфинитив viajar требует единственного числа — gusta."],
      ["Invité a las dos vecinas. ___ invité ayer.","Я пригласил обеих соседок. Я пригласил их вчера.","Las","Los | La | Lo","Для прямого дополнения женского рода во множественном числе используется las."],
  ]),
  grammarTopic("past", "Простое и незавершённое прошедшее время", [
    {
      heading: "Привычка или фон",
      explanation: "Imperfecto описывает то, что происходило регулярно или уже шло в определённый момент. Обратите внимание на указание частоты.",
      example: ["De niño ", "jugaba", " aquí todos los días."],
      translation: "В детстве я каждый день играл здесь.",
    },
    {
      heading: "Завершённое событие",
      explanation: "Indefinido обозначает отдельное событие. В этом примере чтение было фоном, а звонок произошёл в конкретный момент.",
      example: ["Mientras leía, ", "sonó", " el teléfono."],
      translation: "Пока я читал, зазвонил телефон.",
    },
  ], [
      ["Ayer ___ a Ana a las cinco.","Вчера я увидел Ану в пять.","vi","veo | veré | veíamos","Завершённое событие выражено формой vi."],
      ["De niña, Julia ___ al parque cada domingo.","В детстве Хулия ходила в парк каждое воскресенье.","iba","fuiste | irá | va","Для регулярного прошлого используется imperfecto. У ir нужная форма — iba."],
      ["___ frío cuando salimos.","Когда мы вышли, было холодно.","Hacía","Haré | Hacíamos | Hacen","Погода даёт фон. В таком обороте используется третье лицо hacía."],
      ["El año pasado Marta ___ un coche.","В прошлом году Марта купила машину.","compró","compramos | comprará | compras","Говорим о завершившейся покупке, форма для Marta — compró."],
      ["Mientras yo ___, sonó el teléfono.","Пока я читал, зазвонил телефон.","leía","leíste | leeré | leo","Чтение уже продолжалось в момент звонка, нужен imperfecto."],
  ]),
  grammarTopic("future", "Ближайшее и простое будущее", [
    {
      heading: "Что вы собираетесь сделать",
      explanation: "Поставьте ir в настоящем времени, затем a и инфинитив. В форме voy a llamar намерение относится к говорящему.",
      example: ["", "Voy a llamar", " a mi hermana."],
      translation: "Я собираюсь позвонить сестре.",
    },
    {
      heading: "Прогноз или обещание",
      explanation: "В futuro simple обычно добавляют к инфинитиву -é, -ás, -á, -emos, -éis или -án. У отдельных глаголов особая основа, например tendr- у tener и har- у hacer.",
      example: ["Mañana ", "hará", " frío."],
      translation: "Завтра будет холодно.",
    },
  ], [
      ["Mañana voy ___ estudiar.","Завтра я собираюсь заниматься.","a","de | por | en","Перифраз будущего требует a между ir и инфинитивом."],
      ["Nosotros vamos a ___ temprano.","Мы собираемся уйти рано.","salir","salimos | saliendo | saldrá","После vamos a ставится инфинитив."],
      ["El próximo año yo ___ más tiempo.","В следующем году у меня будет больше времени.","tendré","tendrá | tendrán | tendremos","Для yo в будущем нужна основа tendr- и окончание -é."],
      ["¿Qué ___ tú mañana?","Что ты будешь делать завтра?","harás","haré | haremos | harán","Для tú будущее от hacer — harás."],
      ["Ellos ___ pronto.","Они скоро вернутся.","volverán","volveremos | volverá | volverás","Для ellos в futuro simple окончание -án."],
  ]),
  grammarTopic("por-para", "Предлоги por и para", [
    {
      heading: "Цель, адресат или срок",
      explanation: "Para отвечает на вопросы «для чего?», «для кого?» или «к какому сроку?». Перед действием, которое выражает цель, поставьте para и инфинитив.",
      example: ["Estudio español ", "para", " trabajar en Madrid."],
      translation: "Я учу испанский, чтобы работать в Мадриде.",
    },
    {
      heading: "Причина, путь или обмен",
      explanation: "Por помогает объяснить причину, назвать маршрут или указать цену. Когда благодарите, после por назовите то, за что вы благодарны.",
      example: ["Gracias ", "por", " tu ayuda."],
      translation: "Спасибо за твою помощь.",
    },
  ], [
      ["Este regalo es ___ ti.","Этот подарок для тебя.","para","por | desde | entre","Para указывает на получателя."],
      ["Gracias ___ tu ayuda.","Спасибо за твою помощь.","por","para | a | hacia","В благодарности за что-либо используется por."],
      ["Mañana pasaremos ___ el centro.","Завтра мы проедем через центр.","por","para | de | sin","Por показывает, по какому пути или через какое место."],
      ["Tengo que terminarlo ___ el lunes.","Я должна закончить это к понедельнику.","para","por | sobre | con","Para con fecha указывает на срок."],
      ["Estudio español ___ hablar con mis vecinos.","Я учу испанский, чтобы разговаривать с соседями.","para","por | tras | salvo","Цель действия выражена para + инфинитивом."],
  ]),
  grammarTopic("subjunctive", "Введение в сослагательное наклонение", [
    {
      heading: "Желание",
      explanation: "Если один человек хочет, чтобы другой что-то сделал, после quiero que нужен subjuntivo. Выбирайте форму по тому, кто выполнит действие.",
      example: ["Quiero que ", "vengas", " mañana."],
      translation: "Я хочу, чтобы ты пришёл завтра.",
    },
    {
      heading: "Сомнение или необходимость",
      explanation: "После dudo que и es importante que обычно нужен subjuntivo. У правильных глаголов на -ar в этом времени появляется гласная e, у -er и -ir гласная a.",
      example: ["Es importante que ", "lleguemos", " a tiempo."],
      translation: "Важно, чтобы мы пришли вовремя.",
    },
  ], [
      ["Quiero que tú ___ mañana.","Я хочу, чтобы ты завтра пришёл.","vengas","vienes | vengo | vienen","После quiero que нужна форма subjuntivo. Для tú это vengas."],
      ["Es importante que ustedes ___ a tiempo.","Важно, чтобы вы пришли вовремя.","lleguen","llegan | llegamos | llega","В выражении необходимости используется subjuntivo. Для ustedes нужна форма lleguen."],
      ["Dudo que ella ___ la respuesta.","Я сомневаюсь, что она знает ответ.","sepa","sabe | sabes | sabemos","Dudo que выражает сомнение и требует subjuntivo."],
      ["Espero que todos ___ bien.","Надеюсь, у всех всё хорошо.","estén","están | estamos | estás","После espero que здесь нужно estén для todos."],
      ["Te pido que me ___ la verdad.","Я прошу тебя сказать мне правду.","digas","dices | digo | dicen","Просьба с pedir que требует subjuntivo, форма для tú — digas."],
  ]),
];
