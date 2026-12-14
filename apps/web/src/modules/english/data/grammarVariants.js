// The first choice in each pattern is the answer. Each context supplies a natural
// English phrase and its Russian equivalent. Keep pattern order stable for saved rounds.
const noun = `the schedule/расписание
the contract/договор
the budget/бюджет
the report/отчёт
the manual/руководство
the menu/меню
the map/карту
the invoice/счёт
the guest list/список гостей
the application/заявку
the brochure/брошюру
the timetable/график
the recording/запись
the survey/опрос
the draft/черновик`;

const plural = `the results/результаты
the details/подробности
the photos/фотографии
the figures/цифры
the files/файлы
the receipts/чеки
the tickets/билеты
the emails/письма
the notes/заметки
the plans/планы
the documents/документы
the messages/сообщения
the records/записи
the estimates/сметы
the prices/цены`;

const actions = `cook dinner/готовить ужин
work from home/работать из дома
get up early/рано вставать
take the bus/ездить на автобусе
speak in public/выступать на публике
shop online/покупать в интернете
share a room/делить комнату
travel alone/путешествовать в одиночку
exercise outdoors/тренироваться на улице
study at night/заниматься по ночам
walk to work/ходить на работу пешком
wear glasses/носить очки
drive in the city/ездить по городу за рулём
eat lunch late/поздно обедать
write by hand/писать от руки`;

const activities = `cooking dinner/приготовлению ужина
working from home/работе из дома
getting up early/ранним подъёмам
taking the bus/поездкам на автобусе
speaking in public/публичным выступлениям
shopping online/покупкам в интернете
sharing a room/совместному проживанию
traveling alone/путешествиям в одиночку
exercising outdoors/тренировкам на улице
studying at night/ночным занятиям
walking to work/походам на работу пешком
wearing glasses/ношению очков
driving in the city/вождению в городе
eating lunch late/поздним обедам
writing by hand/письму от руки`;

const infinitives = `call the client/позвонить клиенту
send a reminder/отправить напоминание
book a room/забронировать номер
close the window/закрыть окно
buy some bread/купить хлеб
find the address/найти адрес
check the door/проверить дверь
pick up the parcel/забрать посылку
copy the key/сделать копию ключа
change the password/сменить пароль
bring a towel/принести полотенце
finish the report/закончить отчёт
pay the bill/оплатить счёт
visit the museum/посетить музей
fix the lamp/починить лампу`;

const gerunds = `calling clients/звонков клиентам
sending reminders/отправки напоминаний
booking rooms/бронирования номеров
answering emails/ответов на письма
shopping online/покупок в интернете
looking for bargains/поиска выгодных предложений
watering plants/полива растений
carrying parcels/переноски посылок
cutting keys/изготовления ключей
changing passwords/смены паролей
doing laundry/стирки
writing reports/составления отчётов
paying bills/оплаты счетов
visiting museums/посещения музеев
repairing lamps/ремонта ламп`;

const people = `Maya/Майя
Emma/Эмма
Nina/Нина
Sofia/София
Anna/Анна
Elena/Елена
Tanya/Таня
Julia/Юлия
Sara/Сара
Diana/Диана
Lena/Лена
Ira/Ира
Mila/Мила
Vera/Вера
Nadia/Надя`;

const places = `the station/станции/станцию
the library/библиотеке/библиотеку
the café/кафе/кафе
the airport/аэропорту/аэропорт
the museum/музее/музей
the pool/бассейне/бассейн
the theater/театре/театр
the office/офисе/офис
the market/рынке/рынок
the clinic/клинике/клинику
the gym/спортзале/спортзал
the hotel/гостинице/гостиницу
the school/школе/школу
the bank/банке/банк
the studio/студии/студию`;

const adjectives = `quiet/тихо/тихим
clean/чисто/чистым
bright/светло/светлым
cold/холодно/холодным
dark/темно/тёмным
warm/тепло/тёплым
noisy/шумно/шумным
empty/пусто/пустым
small/тесно/тесным
crowded/многолюдно/переполненным
dusty/пыльно/пыльным
dry/сухо/сухим
damp/сыро/сырым
messy/неприбранно/неопрятным
peaceful/спокойно/спокойным`;

const professions = `driver/водителя
teacher/учителя
chef/повара
doctor/врача
nurse/медсестры
pilot/пилота
designer/дизайнера
lawyer/юриста
mechanic/механика
guide/гида
translator/переводчика
coach/тренера
carpenter/плотника
gardener/садовника
baker/пекаря`;

function pattern(contexts, prompt, translation, choices, reason) {
  return contexts.split('\n').map(row => {
    const [english, russian, alternate] = row.split('/');
    return {
      prompt: prompt.replaceAll('@', english),
      translation: translation.replaceAll('@', russian).replaceAll('#', alternate ?? russian),
      choices: choices.replaceAll('@', english).split('|'),
      reason,
    };
  });
}

const p = pattern;

const banks = {
  'present-perfect': [
    p(noun, 'We ___ @ yet. Could you give us another minute?', 'Мы ещё не проверили @. Можно нам ещё минутку?', "haven't checked|hasn't checked|haven't check", 'С we используется have, а после него стоит третья форма checked.'),
    p(plural, 'She ___ already sent @, so check your inbox.', 'Она уже отправила @, так что проверь входящие.', 'has|have|is', 'С she используем has, затем третью форму sent.'),
    p(noun, 'How many times ___ they revised @ so far?', 'Сколько раз они к этому моменту пересмотрели @?', 'have|has|did', 'So far связывает действие с настоящим. В вопросе с they ставим have перед подлежащим.'),
    p(noun, 'The committee has just ___ @ to the organizers.', 'Комитет только что передал @ организаторам.', 'given|gave|give', 'После has нужна третья форма глагола give: given.'),
    p(places, 'This is the first time I ___ to @.', 'Я впервые в жизни побывал(а) там, в @.', 'have been|have went|was been', 'В конструкции This is the first time используем Present Perfect. Третья форма be — been.'),
    p(plural, 'I ___ @ since Monday, and I still need them.', 'С понедельника я не видел(а) @, а они мне всё ещё нужны.', "haven't seen|didn't see|haven't saw", 'Since Monday указывает начало периода, который продолжается сейчас.'),
  ],
  'past-continuous': [
    p(noun, 'At exactly nine yesterday we ___ @. We started at eight and finished at ten.', 'Ровно в девять вчера мы проверяли @. Мы начали в восемь, а закончили в десять.', 'were checking|was checking|were check', 'Действие уже шло в указанный момент. С we используется were и форма на -ing.'),
    p(people, 'While @ was cycling home, a car ___ right in front of her.', 'Пока @ ехала домой на велосипеде, прямо перед ней остановилась машина.', 'stopped|was stop|stop', 'Фоновое действие стоит в Past Continuous, а короткое событие — в Past Simple.'),
    p(plural, 'What ___ you doing with @ when the lights went out?', 'Что вы делали с этими вещами (@), когда погас свет?', 'were|was|did', 'Вопрос о процессе в прошлом строится с were перед you.'),
    p(noun, 'I was halfway through reading @ when my phone ___.', 'Я дочитал(а) @ до середины, когда зазвонил телефон.', 'rang|ringed|rung', 'Звонок прервал процесс. Прошедшая форма ring — rang.'),
    p(places, 'She was still ___ to @ when I called. She hadn’t arrived yet.', 'Когда я позвонил(а), она ещё ехала в #. Она пока не приехала.', 'driving|drove|drive', 'После was в Past Continuous используется форма driving.'),
    p(plural, 'They hadn’t started yet: they ___ @ when we arrived.', 'К нашему приходу они ещё не проверяли @. Они даже не начинали.', "weren't checking|wasn't checking|weren't check", 'Отрицание: they + weren’t + форма глагола на -ing.'),
  ],
  'compare-tenses': [
    p(noun, 'I ___ @ yesterday, during the afternoon meeting.', 'Вчера на дневном совещании я проверил(а) @.', 'checked|have checked|will check', 'Yesterday указывает на законченный период в прошлом.'),
    p(noun, 'By the time the meeting began, she ___ @. The check was already complete.', 'К началу встречи она уже проверила @.', 'had checked|has checked|was checking', 'Past Perfect показывает, что проверка завершилась до другого события в прошлом.'),
    p(plural, 'We ___ @ right now. Can I call you back?', 'Мы сейчас проверяем @. Можно я перезвоню?', 'are checking|have checked|will check', 'Right now и просьба перезвонить указывают на текущий процесс.'),
    p(noun, 'According to the job description, the manager ___ @ every Friday.', 'По должностной инструкции руководитель проверяет @ каждую пятницу.', 'checks|check|is checking', 'Устоявшаяся обязанность описывается в Present Simple.'),
    p(plural, 'We promise we ___ @ before tomorrow’s call.', 'Обещаем, что проверим @ до завтрашнего звонка.', 'will check|have checked|were checking', 'Для обещания о будущем обычно используем will.'),
    p(plural, 'By the time you arrive tomorrow, we ___ checking @.', 'К твоему завтрашнему приезду мы уже закончим проверять @.', 'will have finished|had finished|have finish', 'Future Perfect показывает, что действие будет завершено к определённому моменту в будущем.'),
  ],
  'l7-practice': [
    p(actions, 'I ___ @, but I stopped years ago.', 'Раньше я часто мог(ла) @, но уже давно этого не делаю.', 'used to|use to|am used to', 'Used to + начальная форма описывает привычку, которая осталась в прошлом.'),
    p(actions, 'Did you ___ @ when you lived there?', 'Ты раньше часто мог(ла) @, когда жил(а) там?', 'use to|used to|are used to', 'После did используется начальная форма use to.'),
    p(actions, 'She didn’t ___ @, but now she does it every week.', 'Раньше она не имела привычки @, а теперь делает это каждую неделю.', 'use to|used to|be use to', 'В отрицании didn’t уже выражает прошедшее время. Нужна форма use to.'),
    p(activities, 'I am already ___ @. It feels completely normal now.', 'Я уже привык(ла) к @. Сейчас это кажется совершенно обычным.', 'used to|use to|get used to', 'Be used to + герундий означает, что привычка уже сформировалась.'),
    p(activities, 'It took me six weeks to ___ @. The first few days were the hardest.', 'Мне потребовалось шесть недель, чтобы привыкнуть к @. Первые дни были самыми трудными.', 'get used to|used to|get use to', 'Get used to описывает процесс привыкания. После to в этом выражении нужен герундий.'),
    p(activities, 'She has finally ___ @. It no longer feels strange to her.', 'Она наконец привыкла к @. Теперь это уже не кажется ей странным.', 'got used to|get used to|use to', 'После has требуется третья форма. Got used to — допустимая британская форма.'),
  ],
  'l8-practice': [
    p(infinitives, 'I’ve just made up my mind: I ___ @.', 'Я только что принял(а) решение @.', 'will|have|will have', 'Will + начальная форма подходит для решения, принятого в момент речи.'),
    p(infinitives, 'We decided last night. We ___ @ tomorrow.', 'Мы решили ещё вчера. Завтра мы собираемся @.', 'are going to|going to|have going to', 'Be going to выражает заранее принятое намерение.'),
    p(places, 'Have you booked it? I ___ you at @ at six tomorrow, as agreed.', 'Ты всё забронировал(а)? Как договорились, завтра в шесть я встречу тебя там, в @.', 'am meeting|had met|meet', 'Present Continuous употребляется для личной договорённости на конкретное время.'),
    p(noun, 'At ten tomorrow I ___ @. I’ll be halfway through it, so please don’t call.', 'Завтра в десять я буду проверять @. Это будет в самом разгаре, поэтому не звони.', 'will be checking|will have checked|have checked', 'Future Continuous описывает процесс в определённый момент будущего.'),
    p(plural, '___ you please bring @ to tomorrow’s meeting?', 'Не принесёшь ли ты @ на завтрашнюю встречу?', 'Will|Are|Have', 'Will you please + начальная форма — вежливая просьба.'),
    p(places, 'We’ll leave as soon as she ___ at @ tomorrow.', 'Завтра мы уйдём, как только она появится там, в @.', 'arrives|will arrive|arrive', 'В придаточном времени после as soon as для будущего обычно используется Present Simple.'),
  ],
  'l10-practice': [
    p(plural, '“I have @.” He told us that he ___ them. Use backshift.', '«У меня эти материалы». Он сказал нам, что у него @. Используй согласование времён.', 'had|has have|have', 'При согласовании времён have в прямой речи переходит в had.'),
    p(noun, '“Where is it?” She asked where @ ___.', '«Где это?» Она спросила, где находится @.', 'was|did it be|was it', 'В косвенном вопросе используется прямой порядок: подлежащее, затем глагол.'),
    p(noun, '“Please read it.” They asked me ___ @.', '«Пожалуйста, прочитай это». Они попросили меня прочитать @.', 'to read|read to|reading to', 'Просьбу передаёт конструкция asked me to + инфинитив.'),
    p(plural, '“Don’t touch them.” She told us ___ @.', '«Не трогайте это». Она велела нам не трогать @.', 'not to touch|to not touching|don’t touch', 'Запрет в косвенной речи передаётся конструкцией told us not to + инфинитив.'),
    p(places, '“Are you waiting there?” She asked ___ I was waiting at @.', '«Ты ждёшь там?» Она спросила, жду ли я там, в @.', 'whether|what|that', 'В общий косвенный вопрос вводим whether или if.'),
    p(people, '@ said, “I will be there at six.” She said she ___ be there at six. Use backshift.', '@ сказала: «Я буду там в шесть». Она сказала, что будет там в шесть. Используй согласование времён.', 'would|will to|had', 'При согласовании времён will переходит в would.'),
  ],
  'l11-practice': [
    p(noun, 'As a rule, @ ___ by two people before publication.', 'По правилам @ проверяют два человека перед публикацией.', 'is checked|are checked|is check', 'В Present Simple Passive с подлежащим в единственном числе используем is + checked.'),
    p(plural, 'Yesterday, @ ___ by the new assistant.', 'Вчера @ проверил новый помощник.', 'were checked|was checked|were checking', 'В Past Simple Passive с подлежащим во множественном числе используем were + checked.'),
    p(noun, 'No edits are possible right now. @ is being ___ by the editor.', 'Редактировать сейчас нельзя. Редактор проверяет @.', 'checked|checking|check', 'После is being в страдательном залоге нужна третья форма глагола.'),
    p(plural, 'The audit is over. @ have already been ___.', 'Аудит завершён. @ уже проверили.', 'checked|check|checking', 'После have been в страдательном залоге нужна третья форма глагола.'),
    p(noun, 'There’s no rush: @ will ___ by a specialist tomorrow.', 'Спешки нет. Завтра @ проверит специалист.', 'be checked|be checking|checked', 'Future Simple Passive строится как will be + третья форма глагола.'),
    p(plural, 'For security reasons, @ must ___ before the meeting.', 'В целях безопасности @ нужно проверить до встречи.', 'be checked|are checking|checked', 'После модального must пассив строится с be + третьей формой глагола.'),
  ],
  'l13-practice': [
    p(adjectives, 'The room was ___ @ that I immediately noticed the difference.', 'В комнате было так @, что я сразу заметил(а) разницу.', 'so|such|such a', 'Перед одним прилагательным используется so.'),
    p(professions, 'I’ve never worked with ___ patient @ before.', 'Мне ещё не доводилось работать с настолько терпеливым человеком на должности @.', 'such a|so|such an', 'Such a ставится перед сочетанием patient + исчисляемое существительное.'),
    p(plural, 'There were ___ many questions about @ that the meeting ran over.', 'О том, что касается этих материалов (@), было столько вопросов, что встреча затянулась.', 'so|such|such a', 'Перед many употребляется so: so many questions.'),
    p(noun, 'There was ___ little time to check @ that we had to ask for an extension.', 'Времени проверить @ было так мало, что пришлось попросить отсрочку.', 'so|such|such a', 'Перед little в значении количества употребляется so.'),
    p(places, 'We had ___ a good time at @ that we went back the next day.', 'Там, в @, мы так хорошо провели время, что вернулись на следующий день.', 'such|so|such an', 'После пропуска уже есть a. Правильный порядок: such a good time.'),
    p(adjectives, 'It was ___ @ inside that we decided to sit outside instead.', 'Внутри было настолько @, что мы решили сесть снаружи.', 'so|such|such an', 'Перед описательным прилагательным без существительного нужно so.'),
  ],
};

const events = [
  'the interview/собеседования', 'the meeting/встречи', 'the competition/соревнования',
  'the exam/экзамена', 'the concert/концерта', 'the exhibition/выставки',
  'the presentation/презентации', 'the performance/выступления', 'the festival/фестиваля',
  'the conference/конференции', 'the reception/приёма', 'the game/игры',
  'the test/теста', 'the race/забега', 'the ceremony/церемонии',
].join('\n');

const teams = [
  'the nurses/медсёстры', 'the teachers/учителя', 'the drivers/водители',
  'the guides/гиды', 'the cooks/повара', 'the editors/редакторы',
  'the designers/дизайнеры', 'the volunteers/волонтёры', 'the musicians/музыканты',
  'the coaches/тренеры', 'the cleaners/уборщики', 'the lifeguards/спасатели',
  'the runners/бегуны', 'the actors/актёры', 'the engineers/инженеры',
].join('\n');

const mix = {
  'l1-practice': [
    p(events, 'She made all the necessary ___ before @.', 'До начала @ она всё подготовила.', 'preparations|prepare|prepared', 'После necessary нужно существительное preparations.'),
    p(events, 'The team paid close ___ during the preparation for @.', 'Команда была очень внимательна при подготовке в преддверии @.', 'attention|attentive|attend', 'В выражении pay attention используется существительное attention.'),
    p(plural, 'Please ___ a look at @ before making a decision.', 'Пожалуйста, взгляни на @ перед тем, как принимать решение.', 'take|make|do', 'Take a look at означает «взглянуть на».'),
    p(infinitives, 'She gets ___ when she has to @ on short notice.', 'Она начинает нервничать, когда ей неожиданно приходится @.', 'nervous|nervously|nervousness', 'Get в значении изменения состояния сочетается с прилагательным.'),
    p(noun, 'It was hard to make ___ of @.', 'Разобраться, что означает @, было трудно.', 'sense|sensible|sensibly', 'Make sense of означает «понять, разобраться в чём-либо».'),
    p(teams, 'All week, @ have been making ___ on the project.', 'Всю неделю @ продвигались в работе над проектом.', 'progress|progressive|progressing', 'В сочетании make progress нужен неисчисляемый progress.'),
  ],
  'l3-practice': [
    p(plural, 'Can you ___ the difference between @ and the original copies?', 'Можешь определить, чем @ отличаются от оригиналов?', 'tell|speak|talk', 'Tell the difference означает «увидеть различие».'),
    p(noun, 'They handled the issue with @ very ___.', 'Они очень профессионально решили проблему с документом или материалом (@).', 'professionally|professional|profession', 'Способ действия описывает наречие professionally.'),
    p(people, '@ gave us a clear ___ of what went wrong.', '@ понятно объяснила нам, что пошло не так.', 'explanation|explain|explaining', 'После a clear здесь нужно существительное explanation.'),
    p(teams, 'It was ___ that @ needed more time.', 'Было очевидно, что @ нужно больше времени.', 'obvious|obviously|obviousness', 'В конструкции It was … that здесь нужно прилагательное obvious.'),
    p(events, 'She is in ___ of the organization of @.', 'Она отвечает за организацию @.', 'charge|charged|charges', 'In charge of означает «отвечать за».'),
    p(noun, 'We took @ into ___ before deciding.', 'Перед тем как принять решение, мы приняли во внимание @.', 'account|count|counting', 'Take into account означает «учитывать».'),
  ],
  'l4-practice': [
    p(places, 'Where ___ she usually wait? At @?', 'Где она обычно ждёт? Там, в @?', 'does|do|is', 'В вопросе Present Simple с she используется does.'),
    p(teams, '___ @ need a key to get inside?', 'Чтобы войти, @ должны взять ключ?', 'Do|Does|Are', 'В вопросе Present Simple с подлежащим во множественном числе используется do.'),
    p(plural, 'Why ___ you send @ yesterday? We didn’t need them yet.', 'Почему ты вчера отправил(а) @? Они ещё не были нам нужны.', 'did|do|were', 'В вопросе о завершённом действии вчера используется did.'),
    p(teams, 'Every one of @ ___ their own locker.', 'У каждого из этой группы (@) есть свой шкафчик.', 'has|have|having', 'Подлежащее every one в единственном числе, поэтому используется has.'),
    p(places, 'The taxi will drop us ___ at @.', 'Такси высадит нас там, в @.', 'off|with|over', 'Drop someone off означает «высадить пассажира».'),
    p(plural, 'Could you look ___ @ and tell me whether they’re ready to publish?', 'Можешь просмотреть @ и сказать, готовы ли они к публикации?', 'through|after|for', 'Look through означает «просмотреть».'),
  ],
  'l5-practice': [
    p(events, 'Are you ready ___ the start of @?', 'Ты готов(а) к началу @?', 'for|of|about', 'Ready for ставится перед существительным, указывающим, к чему кто-то готов.'),
    p(noun, 'She is responsible ___ checking @.', 'Она отвечает за то, чтобы проверить @.', 'for|at|of', 'Прилагательное responsible в этом значении требует for.'),
    p(plural, 'The quality of @ ___ important.', 'Качество этих материалов (@) важно.', 'is|are|were', 'Глагол согласуется с quality в единственном числе.'),
    p(teams, 'Both groups of @ ___ ready to start now.', 'Обе группы (@) уже готовы начать.', 'are|is|was', 'Both groups — подлежащее во множественном числе.'),
    p(people, 'Everybody said @ was good ___ solving puzzles.', 'Все говорили, что @ хорошо разгадывает головоломки.', 'at|to|of', 'Умение выражается сочетанием good at + герундий.'),
    p(plural, 'We agree ___ you that @ need a second review.', 'Мы согласны с тобой, что @ надо перепроверить.', 'with|to|on', 'Agree with someone означает «соглашаться с кем-либо».'),
  ],
  'l6-practice': [
    p(infinitives, 'She needs more ___ before she can @ on her own.', 'Ей нужно больше опыта, прежде чем она сможет самостоятельно @.', 'experience|experienced|experiential', 'После more здесь нужно существительное experience.'),
    p(plural, 'Someone must have ___ @ by mistake.', 'Должно быть, кто-то удалил @ по ошибке.', 'deleted|delete|deleting', 'После must have нужна третья форма глагола deleted.'),
    p(noun, 'Don’t let anyone ___ you into approving @.', 'Не позволяй никому уговаривать тебя утвердить @.', 'talk|talks|talking', 'После let + дополнение употребляется инфинитив без to.'),
    p(people, 'To everyone’s ___, @ volunteered to go first.', 'Ко всеобщему удивлению @ вызвалась первой.', 'surprise|surprising|surprised', 'В выражении to someone’s surprise используется существительное.'),
    p(plural, '@ look ___, but appearances can be misleading.', 'На вид @ выглядят надёжно, но внешность бывает обманчива.', 'reliable|reliably|reliability', 'Look в значении «выглядеть» здесь сочетается с прилагательным reliable.'),
    p(noun, 'The editor had trouble ___ @ because the print was so small.', 'Редактору было трудно прочесть @ из-за очень мелкого шрифта.', 'reading|read|reads', 'После have trouble употребляется форма глагола на -ing.'),
  ],
  'l9-practice': [
    p(infinitives, 'She agreed ___ @ before noon.', 'Она согласилась до полудня @.', 'to|for|at', 'Agree + to + инфинитив передаёт согласие на действие.'),
    p(events, 'We’re thinking ___ the best way to handle the logistics of @.', 'Мы думаем, как лучше организовать подготовку в преддверии @.', 'about|at|from', 'Think about означает «размышлять о чём-либо».'),
    p(infinitives, 'It’s important ___ @ today.', 'Важно сегодня @.', 'to|of|for', 'После It’s important здесь нужен инфинитив с to.'),
    p(events, 'They apologized ___ arriving after the start of @.', 'Они извинились за то, что пришли после начала @.', 'for|of|at', 'После apologize для обозначения причины используется for.'),
    p(events, 'She insisted ___ arriving before the start of @.', 'Она настояла на том, чтобы прийти до начала @.', 'on|to|of', 'Insist on + форма на -ing указывает, на чём настаивают.'),
    p(infinitives, 'Could you show me how ___ @?', 'Можешь показать мне, как @?', 'to|for|by', 'После how в значении способа употребляется инфинитив с to.'),
  ],
  'l12-practice': [
    p(adjectives, 'The room was ___ @ for our video shoot, so we moved to another room.', 'В комнате было слишком @ для съёмки, поэтому мы перешли в другую комнату.', 'too|very|enough', 'Too + прилагательное + for означает «слишком … для чего-либо».'),
    p(adjectives, 'Is the room @ ___ or should we look for a different one?', 'В комнате достаточно подходящие условия? Сейчас там @. Или нам поискать другую?', 'enough|too|very', 'Enough ставится после прилагательного.'),
    p(people, '@ was surprised that she ___ recognized the place after twelve years.', '@ удивилась, что спустя двенадцать лет едва узнала это место.', 'barely|enough|very', 'Barely означает «едва». Перед recognized здесь подходит наречие степени.'),
    p(places, 'The entrance to @ is ___ too narrow for a wheelchair.', 'Вход в # слишком узкий для кресла-коляски.', 'far|enough|muchly', 'Far усиливает too.'),
    p(teams, '@ were ___ ready to leave. They just needed another minute.', '@ были почти готовы уходить. Им нужна была ещё минута.', 'almost|enough|utter', 'Almost означает «почти» и стоит перед ready.'),
    p(plural, 'We spent ___ the entire afternoon reviewing @.', 'Мы потратили почти всю вторую половину дня на проверку материалов (@).', 'nearly|quite to|too many', 'Nearly означает «почти» и употребляется перед the entire afternoon.'),
  ],
  'l14-practice': [
    p(gerunds, 'She is tired ___ @ every day.', 'Она устала от ежедневных занятий в области @.', 'of|about|with', 'После tired в значении «надоело» употребляется of.'),
    p(events, 'It depends ___ the outcome of @.', 'Это зависит от исхода @.', 'on|for|with', 'Depend on означает «зависеть от».'),
    p(infinitives, 'She persuaded him ___ @.', 'Она уговорила его @.', 'to|for|by', 'После persuade + дополнение употребляется инфинитив с to.'),
    p(plural, 'They prevented us ___ publishing @.', 'Они помешали нам опубликовать @.', 'from|to|about', 'Prevent someone from + герундий означает «помешать кому-либо сделать что-либо».'),
    p(plural, 'She warned me ___ sharing @ with strangers.', 'Она предостерегла меня от того, чтобы делиться материалами (@) с посторонними.', 'against|to|at', 'Warn against + герундий передаёт предостережение от действия.'),
    p(events, 'They succeeded ___ arranging two extra rehearsals before the start of @.', 'Им удалось устроить две дополнительные репетиции до начала @.', 'in|on|to', 'После succeed используется in + герундий.'),
  ],
  'l15-practice': [
    p(infinitives, 'There is ___ time to @. We only have a minute.', 'Чтобы @, у нас почти нет времени. Есть всего минута.', 'little|few|many', 'С неисчисляемым time используется little.'),
    p(plural, 'She gave me a useful ___ of advice about @.', 'Она дала мне полезный совет насчёт материалов (@).', 'piece|biting|number', 'Advice неисчисляемое. Один совет — a piece of advice.'),
    p(plural, 'The folder is empty. There aren’t ___ copies of @ in it.', 'Папка пуста. В ней нет ни одной копии этих материалов (@).', 'any|much|every', 'Any используется с существительным во множественном числе в отрицании.'),
    p(teams, 'There are ___ @ available today than yesterday.', 'Сегодня доступно меньше специалистов из этой группы (@), чем вчера.', 'fewer|less of|fewest', 'Сравнение количества исчисляемых предметов строится с fewer.'),
    p(places, 'Can I ___ your bike to get to @?', 'Можно одолжить твой велосипед, чтобы доехать в #?', 'borrow|lend|let', 'Borrow означает «взять взаймы».'),
    p(infinitives, 'She didn’t ___ anything about her plan to @.', 'Она ничего не сказала о своём намерении @.', 'say|speak to|say to', 'Say может сочетаться с прямым дополнением anything.'),
  ],
  'l16-practice': [
    p(infinitives, 'She is considering ___ the team @.', 'Она думает о том, чтобы попросить команду @.', 'asking|to ask|ask', 'После consider действие выражается герундием.'),
    p(infinitives, 'She managed ___ @ before everyone arrived.', 'Она успела @ до прихода остальных.', 'to|by|on', 'После manage используется инфинитив с to.'),
    p(infinitives, 'She keeps ___ to @, but she always remembers later.', 'Она всё время забывает @, но позже всегда вспоминает.', 'forgetting|to forget|forget', 'После keep со значением повторяющегося действия употребляется герундий.'),
    p(infinitives, 'We stopped ___ @, then carried on with what we were doing.', 'Мы прервали работу, чтобы @, а потом продолжили.', 'to|by|at', 'Stop to do означает остановиться, чтобы сделать другое дело.'),
    p(infinitives, 'She avoids ___ reminders to @. She prefers a paper checklist.', 'Она старается не ставить напоминания, чтобы @. Она предпочитает бумажный список.', 'setting|to set|set', 'После avoid употребляется герундий.'),
    p(infinitives, 'Please remember ___ @ before you leave.', 'Пожалуйста, не забудь @ перед уходом.', 'to|for|on', 'Remember to do означает «не забыть о предстоящем действии».'),
  ],
  'l16-people': [
    p(people, '@ was ___ by the good news.', '@ обрадовалась хорошим новостям.', 'delighted|delightful|delight', 'Delighted передаёт чувство человека.'),
    p(people, 'I found @’s explanation very ___. I lost track by the second sentence.', 'Объяснение, которое дала @, показалось мне запутанным. Я потерял(а) нить уже на втором предложении.', 'confusing|confused|confusion', 'Confusing характеризует то, что вызывает замешательство.'),
    p(professions, 'We need someone ___ enough to do the work of a @ without supervision.', 'Нам нужен человек с достаточным опытом, чтобы выполнять работу @ без присмотра.', 'experienced|experience|experiences', 'Для описания человека перед enough требуется прилагательное experienced.'),
    p(people, '@ spoke ___ even though she had never addressed such a large group.', '@ говорила уверенно, хотя раньше не выступала перед такой большой группой.', 'confidently|confident|confidence', 'Глагол spoke в этом контексте требует наречия confidently.'),
    p(teams, 'Their ___ impressed me: @ waited calmly for an hour without complaining.', 'Их терпение меня впечатлило. @ спокойно ждали целый час, не жалуясь.', 'patience|patient|patiently', 'После their здесь нужно существительное patience.'),
    p(people, '@ gets ___ when she has to listen to the same explanation over and over.', '@ становится скучно, когда ей приходится снова и снова слушать одно объяснение.', 'bored|boring|boredom', 'Bored описывает состояние человека, которому скучно.'),
  ],
};

const allBanks = { ...banks, ...mix };

export function grammarVariants(topicId) {
  return allBanks[topicId].flat().map((task, index) => ({
    ...task,
    id: topicId + '-extra-' + (index + 1),
    answers: [task.choices[0]],
  }));
}
