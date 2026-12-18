import { exercise as e, rows } from './variants.js';

const verbs = rows(`
raditi|od kuće|работать из дома|radim|radiš|radimo|radite|rade|radio|radila|radili
čitati|knjigu|читать книгу|čitam|čitaš|čitamo|čitate|čitaju|čitao|čitala|čitali
pisati|izveštaj|писать отчёт|pišem|pišeš|pišemo|pišete|pišu|pisao|pisala|pisali
govoriti|srpski|говорить по-сербски|govorim|govoriš|govorimo|govorite|govore|govorio|govorila|govorili
gledati|film|смотреть фильм|gledam|gledaš|gledamo|gledate|gledaju|gledao|gledala|gledali
piti|čaj|пить чай|pijem|piješ|pijemo|pijete|piju|pio|pila|pili
jesti|supu|есть суп|jedem|jedeš|jedemo|jedete|jedu|jeo|jela|jeli
kuvati|ručak|готовить обед|kuvam|kuvaš|kuvamo|kuvate|kuvaju|kuvao|kuvala|kuvali
učiti|nove reči|учить новые слова|učim|učiš|učimo|učite|uče|učio|učila|učili
slušati|muziku|слушать музыку|slušam|slušaš|slušamo|slušate|slušaju|slušao|slušala|slušali
čekati|autobus|ждать автобус|čekam|čekaš|čekamo|čekate|čekaju|čekao|čekala|čekali
nositi|ranac|носить рюкзак|nosim|nosiš|nosimo|nosite|nose|nosio|nosila|nosili
kupovati|povrće|покупать овощи|kupujem|kupuješ|kupujemo|kupujete|kupuju|kupovao|kupovala|kupovali
prodavati|voće|продавать фрукты|prodajem|prodaješ|prodajemo|prodajete|prodaju|prodavao|prodavala|prodavali
ići|u prodavnicu|ходить в магазин|idem|ideš|idemo|idete|idu|išao|išla|išli
putovati|vozom|путешествовать поездом|putujem|putuješ|putujemo|putujete|putuju|putovao|putovala|putovali
plivati|u bazenu|плавать в бассейне|plivam|plivaš|plivamo|plivate|plivaju|plivao|plivala|plivali
šetati|pored reke|гулять вдоль реки|šetam|šetaš|šetamo|šetate|šetaju|šetao|šetala|šetali
voziti|bicikl|ездить на велосипеде|vozim|voziš|vozimo|vozite|voze|vozio|vozila|vozili
`);

const things = rows(`
knjiga|knjigu|knjige|knjizi|knjigom|книгу|книги|книге
sveska|svesku|sveske|svesci|sveskom|тетрадь|тетради|тетради
olovka|olovku|olovke|olovci|olovkom|карандаш|карандаша|карандаше
karta|kartu|karte|karti|kartom|карту|карты|карте
torba|torbu|torbe|torbi|torbom|сумку|сумки|сумке
kutija|kutiju|kutije|kutiji|kutijom|коробку|коробки|коробке
flaša|flašu|flaše|flaši|flašom|бутылку|бутылки|бутылке
fotografija|fotografiju|fotografije|fotografiji|fotografijom|фотографию|фотографии|фотографии
beležnica|beležnicu|beležnice|beležnici|beležnicom|записную книжку|записной книжки|записной книжке
olovčica|olovčicu|olovčice|olovčici|olovčicom|маленький карандаш|маленького карандаша|маленьком карандаше
sto|sto|stola|stolu|stolom|стол|стола|столе
telefon|telefon|telefona|telefonu|telefonom|телефон|телефона|телефоне
ranac|ranac|ranca|rancu|rancem|рюкзак|рюкзака|рюкзаке
ključ|ključ|ključa|ključu|ključem|ключ|ключа|ключе
ugovor|ugovor|ugovora|ugovoru|ugovorom|договор|договора|договоре
pasoš|pasoš|pasoša|pasošu|pasošem|паспорт|паспорта|паспорте
poklon|poklon|poklona|poklonu|poklonom|подарок|подарка|подарке
paket|paket|paketa|paketu|paketom|посылку|посылки|посылке
pismo|pismo|pisma|pismu|pismom|письмо|письма|письме
`);

const destinations = rows(`
u|škola|školu|škole|školi|в школу|из школы|в школе
u|biblioteka|biblioteku|biblioteke|biblioteci|в библиотеку|из библиотеки|в библиотеке
u|prodavnica|prodavnicu|prodavnice|prodavnici|в магазин|из магазина|в магазине
u|apoteka|apoteku|apoteke|apoteci|в аптеку|из аптеки|в аптеке
u|kancelarija|kancelariju|kancelarije|kancelariji|в офис|из офиса|в офисе
u|bolnica|bolnicu|bolnice|bolnici|в больницу|из больницы|в больнице
u|pošta|poštu|pošte|pošti|на почту|с почты|на почте
na|pijaca|pijacu|pijace|pijaci|на рынок|с рынка|на рынке
na|stanica|stanicu|stanice|stanici|на станцию|со станции|на станции
na|plaža|plažu|plaže|plaži|на пляж|с пляжа|на пляже
u|park|park|parka|parku|в парк|из парка|в парке
u|muzej|muzej|muzeja|muzeju|в музей|из музея|в музее
u|restoran|restoran|restorana|restoranu|в ресторан|из ресторана|в ресторане
u|bioskop|bioskop|bioskopa|bioskopu|в кинотеатр|из кинотеатра|в кинотеатре
u|hotel|hotel|hotela|hotelu|в гостиницу|из гостиницы|в гостинице
na|fakultet|fakultet|fakulteta|fakultetu|на факультет|с факультета|на факультете
na|aerodrom|aerodrom|aerodroma|aerodromu|в аэропорт|из аэропорта|в аэропорту
u|pozorište|pozorište|pozorišta|pozorištu|в театр|из театра|в театре
u|selo|selo|sela|selu|в село|из села|в селе
`);

const men = rows(`
brat|brata|bratu|bratom|brate|брата|брату|братом|брат
drug|druga|drugu|drugom|druže|товарища|товарищу|товарищем|товарищ
prijatelj|prijatelja|prijatelju|prijateljem|prijatelju|друга|другу|другом|друг
profesor|profesora|profesoru|profesorom|profesore|преподавателя|преподавателю|преподавателем|преподаватель
doktor|doktora|doktoru|doktorom|doktore|доктора|доктору|доктором|доктор
učitelj|učitelja|učitelju|učiteljem|učitelju|учителя|учителю|учителем|учитель
direktor|direktora|direktoru|direktorom|direktore|директора|директору|директором|директор
majstor|majstora|majstoru|majstorom|majstore|мастера|мастеру|мастером|мастер
konobar|konobara|konobaru|konobarom|konobaru|официанта|официанту|официантом|официант
vozač|vozača|vozaču|vozačem|vozaču|водителя|водителю|водителем|водитель
prodavac|prodavca|prodavcu|prodavcem|prodavče|продавца|продавцу|продавцом|продавец
Marko|Marka|Marku|Markom|Marko|Марко|Марко|Марко|Марко
Petar|Petra|Petru|Petrom|Petre|Петара|Петару|Петаром|Петар
Miloš|Miloša|Milošu|Milošem|Miloše|Милоша|Милошу|Милошем|Милош
Aleksandar|Aleksandra|Aleksandru|Aleksandrom|Aleksandre|Александра|Александру|Александром|Александр
Ivan|Ivana|Ivanu|Ivanom|Ivane|Ивана|Ивану|Иваном|Иван
Milan|Milana|Milanu|Milanom|Milane|Милана|Милану|Миланом|Милан
Jovan|Jovana|Jovanu|Jovanom|Jovane|Йована|Йовану|Йованом|Йован
Stefan|Stefana|Stefanu|Stefanom|Stefane|Стефана|Стефану|Стефаном|Стефан
`);

const qualities = rows(`nov|nova|novo|nove|stan|knjiga|pismo|Этот жилой объект новый.|Эта книга новая.|Это письмо новое.|Эти книги новые.
star|stara|staro|stare|most|kuća|zdanje|Этот мост старый.|Этот дом старый.|Это здание старое.|Эти дома старые.
lep|lepa|lepo|lepe|park|slika|selo|Этот парк красивый.|Эта картина красивая.|Это село красивое.|Эти картины красивые.
topao|topla|toplo|tople|čaj|supa|mleko|Этот чай тёплый.|Этот суп тёплый.|Это молоко тёплое.|Эти супы тёплые.
hladan|hladna|hladno|hladne|sok|čorba|piće|Этот сок холодный.|Этот суп холодный.|Этот напиток холодный.|Эти супы холодные.
velik|velika|veliko|velike|sto|soba|ogledalo|Этот стол большой.|Эта комната большая.|Это зеркало большое.|Эти комнаты большие.
mali|mala|malo|male|pas|mačka|dete|Эта собака маленькая.|Эта кошка маленькая.|Этот ребёнок маленький.|Эти кошки маленькие.
visok|visoka|visoko|visoke|zid|zgrada|drvo|Эта стена высокая.|Это здание высокое.|Это дерево высокое.|Эти здания высокие.
nizak|niska|nisko|niske|sto|ograda|brdo|Этот стол низкий.|Этот забор низкий.|Этот холм низкий.|Эти ограды низкие.
čist|čista|čisto|čiste|tanjir|čaša|staklo|Эта тарелка чистая.|Этот стакан чистый.|Это стекло чистое.|Эти стаканы чистые.
prljav|prljava|prljavo|prljave|pod|košulja|ogledalo|Этот пол грязный.|Эта рубашка грязная.|Это зеркало грязное.|Эти рубашки грязные.
težak|teška|teško|teške|kofer|torba|pakovanje|Этот чемодан тяжёлый.|Эта сумка тяжёлая.|Эта упаковка тяжёлая.|Эти сумки тяжёлые.
lak|laka|lako|lake|ranac|jakna|odelo|Этот рюкзак лёгкий.|Эта куртка лёгкая.|Этот костюм лёгкий.|Эти куртки лёгкие.
zelen|zelena|zeleno|zelene|džemper|majica|dugme|Этот свитер зелёный.|Эта футболка зелёная.|Эта пуговица зелёная.|Эти футболки зелёные.
plav|plava|plavo|plave|kaput|kapa|odelo|Это пальто синее.|Эта шапка синяя.|Этот костюм синий.|Эти шапки синие.
crven|crvena|crveno|crvene|šal|suknja|odlikovanje|Этот шарф красный.|Эта юбка красная.|Этот знак отличия красный.|Эти юбки красные.
otvoren|otvorena|otvoreno|otvorene|prozor|radnja|skladište|Это окно открыто.|Этот магазин открыт.|Этот склад открыт.|Эти магазины открыты.
zatvoren|zatvorena|zatvoreno|zatvorene|muzej|biblioteka|pozorište|Этот музей закрыт.|Эта библиотека закрыта.|Этот театр закрыт.|Эти библиотеки закрыты.
spreman|spremna|spremno|spremne|izveštaj|večera|jelo|Этот отчёт готов.|Этот ужин готов.|Это блюдо готово.|Эти ужины готовы.
`);

const times = rows(`
Posle doručka|После завтрака
Posle ručka|После обеда
Pred večeru|Перед ужином
U ponedeljak|В понедельник
U utorak|Во вторник
U sredu|В среду
U četvrtak|В четверг
U petak|В пятницу
U subotu|В субботу
U nedelju|В воскресенье
Posle posla|После работы
Posle nastave|После занятий
Pre podne|До полудня
Posle podne|Во второй половине дня
Pre sastanka|Перед встречей
Posle sastanka|После встречи
Oko šest sati|Около шести часов
Kasno uveče|Поздно вечером
Rano ujutru|Рано утром
`);

const rooms = rows(`
na polici|на полке
u ormaru|в шкафу
na stolu|на столе
u vitrini|в витрине
u hodniku|в прихожей
pored vrata|рядом с дверью
za pultom|за стойкой
u radnoj sobi|в кабинете
u fioci|в ящике
na prozoru|у окна
u kuhinji|на кухне
u dnevnoj sobi|в гостиной
na klupi|на скамейке
u ostavi|в кладовой
na recepciji|на стойке администратора
u koferu|в чемодане
ispod kreveta|под кроватью
u skladištu|на складе
u poštanskom sandučetu|в почтовом ящике
`);

const present = verbs.flatMap(([inf, phrase, ru, first, second, we, you, they]) => {
  const forms = [first, second, we, you, they];
  return [
    e(`Ja obično ___ ${phrase} pre podne.`, `У меня обычно принято ${ru} в первой половине дня.`, first, forms, 'С ja употребляется первое лицо единственного числа.', inf),
    e(`Da li ti često ___ ${phrase}?`, `Ты часто привык(ла) ${ru}?`, second, forms, 'С ti употребляется второе лицо единственного числа.', inf),
    e(`Mi sada ___ ${phrase}.`, `Сейчас мы заняты тем, чтобы ${ru}.`, we, forms, 'С mi употребляется первое лицо множественного числа.', inf),
    e(`Vi ___ ${phrase} svakog petka.`, `По пятницам вы обычно привыкли ${ru}.`, you, forms, 'С vi требуется форма второго лица множественного числа.', inf),
    e(`Oni ___ spremni da ${they} ${phrase}.`, `Они готовы ${ru}.`, 'su', ['smo', 'je', 'ste'], 'С oni в настоящем времени краткая форма biti — su.', 'Kratki oblik glagola biti'),
  ];
});

const gender = qualities.flatMap(([masc, fem, neut, femPl, m, f, n, ruM, ruF, ruN, ruP], index) => {
  const forms = [masc, fem, neut, femPl];
  const demonstrative = index % 3;
  return [
    e(`Ovaj ${m} je ___, kao i onaj drugi.`, ruM, masc, forms, 'С существительным мужского рода в единственном числе согласуется форма мужского рода.', masc),
    e(`Ova ${f} je ___.`, ruF, fem, forms, 'С существительным женского рода в единственном числе согласуется форма на -a.', masc),
    e(`Ovo ${n} je ___.`, ruN, neut, forms, 'С существительным среднего рода в единственном числе согласуется форма среднего рода.', masc),
    e(`Ove ${f.slice(0, -1)}e su ___.`, ruP, femPl, forms, 'У прилагательного женского рода во множественном числе здесь окончание -e.', masc),
    e(`Pogledaj: ___ ${[m, f, n][demonstrative]} je ${[masc, fem, neut][demonstrative]}.`, `Посмотри: ${[ruM, ruF, ruN][demonstrative].toLowerCase()}`, ['ovaj', 'ova', 'ovo'][demonstrative], ['ovaj', 'ova', 'ovo', 'ovi'], 'Форма указательного слова зависит от рода: ovaj, ova или ovo.'),
  ];
});

const nominative = value => value[0].toUpperCase() + value.slice(1);

const accusative = things.flatMap(([name, acc, gen, loc, ins, ru], index) => {
  const [prep, place, placeAcc, placeGen, placeLoc, ruTo] = destinations[index];
  const [person, personAcc, personDat, personIns, personVoc, personRu] = men[index];
  const [time, ruTime] = times[index];
  const [room, ruRoom] = rooms[index];
  return [
    e(`Tražim ___ ${room}.`, `Я ищу ${ru} ${ruRoom}.`, acc, [name, gen, loc, ins], 'Искомый предмет после tražim — прямое дополнение в винительном падеже.', name),
    e(`${time} sam video ___ ispred zgrade.`, `${ruTime} перед зданием я увидел ${personRu}.`, personAcc, [person, personDat, personIns, personVoc], 'Для одушевлённого существительного мужского рода винительный совпадает с родительным.', person),
    e(`${time} idemo ${prep} ___.`, `${ruTime} идём ${ruTo}.`, placeAcc, [place, placeGen, placeLoc, place + 'om', place + 'ovi'], 'С u или na при движении к цели употребляется винительный.', place),
    e(`Čekam ___ ispred ${placeGen} već pola sata.`, `Я жду ${personRu} у входа уже полчаса.`, personAcc, [person, personDat, personIns, personVoc], 'Čekati управляет прямым дополнением в винительном падеже.', person),
    e(`${time} donosim ___ u susednu sobu.`, `${ruTime} я приношу ${ru} в соседнюю комнату.`, acc, [name, gen, loc, ins], 'Переносимый предмет является прямым дополнением в винительном падеже.', name),
  ];
});

const genitive = things.flatMap(([name, acc, gen, loc, ins, , ruGen], index) => {
  const [prep, place, placeAcc, placeGen, placeLoc, , ruFrom] = destinations[index];
  const [person, personGen, personDat, personIns, , ruPerson] = men[index];
  const variants = [name, acc, loc, ins];
  const [time, ruTime] = times[index];
  const [room, ruRoom] = rooms[index];
  return [
    e(`Danas ${room} nema ___.`, `Сегодня ${ruRoom} нет ${ruGen}.`, gen, variants, 'После nema при отсутствии предмета употребляется родительный падеж.', name),
    e(`${time} se vraćamo ${prep === 'na' ? 'sa' : 'iz'} ___.`, `${ruTime} мы возвращаемся ${ruFrom}.`, placeGen, [place, placeAcc, placeLoc, place + 'om', place + 'ovi'], 'Iz и sa в значении исходной точки требуют родительного падежа.', place),
    e(`${time} smo dobili poklon od ___.`, `${ruTime} мы получили подарок от ${ruPerson}.`, personGen, [person, personDat, personIns], 'Предлог od требует родительного падежа.', person),
    e(`${time} sam krenuo bez ___.`, `${ruTime} я отправился без ${ruGen}.`, gen, variants, 'После bez требуется родительный падеж.', name),
    e(`${time} smo razgovarali o predlogu ___.`, `Мы говорили о предложении, которое поступило от этого человека: ${person}.`, personGen, [person, personDat, personIns], 'Родительный падеж выражает, кому принадлежит предложение.', person),
  ];
});

const dativeLocative = things.flatMap(([name, acc, gen, loc, ins, ruThing, , ruLoc], index) => {
  const [prep, place, placeAcc, placeGen, placeLoc, , , ruPlace] = destinations[index];
  const [person, personAcc, personDat, personIns, , , ruDat] = men[index];
  const [time, ruTime] = times[index];
  return [
    e(`Dajem ${acc} ___.`, `Я даю ${ruThing} ${ruDat}.`, personDat, [person, personAcc, personIns], 'Получатель после dati ставится в дательный падеж.', person),
    e(`${time} razgovaramo o ___ sa kolegama.`, `${ruTime} мы говорим с коллегами о ${ruLoc}.`, loc, [name, acc, gen, ins], 'Предлог o при указании темы разговора требует предложного падежа.', name),
    e(`Dogovorili smo se da se vidimo ${prep} ___, ${time.toLowerCase()}.`, `Мы договорились встретиться ${ruPlace}.`, placeLoc, [place, placeAcc, placeGen, place + 'om', place + 'ovi'], 'U или na при указании места встречи требуют предложного, а не винительного.', place),
    e(`${time} pomažem ___ kad ima mnogo posla.`, `Я помогаю ${ruDat}, когда у него много работы.`, personDat, [person, personAcc, personIns], 'Глагол pomagati управляет дательным падежом.', person),
    e(`${time} još uvek mislim o ___.`, `Я всё ещё думаю о ${ruLoc}.`, loc, [name, acc, gen, ins], 'Предлог o в сочетании misliti o требует предложного.', name),
  ];
});
const transport = rows(`
autobus|autobusom|autobusa|autobusu|на автобусе
voz|vozom|voza|vozu|на поезде
tramvaj|tramvajem|tramvaja|tramvaju|на трамвае
trolejbus|trolejbusom|trolejbusa|trolejbusu|на троллейбусе
bicikl|biciklom|bicikla|biciklu|на велосипеде
automobil|automobilom|automobila|automobilu|на автомобиле
kombi|kombijem|kombija|kombiju|на микроавтобусе
motocikl|motociklom|motocikla|motociklu|на мотоцикле
skuter|skuterom|skutera|skuteru|на скутере
brod|brodom|broda|brodu|на корабле
čamac|čamcem|čamca|čamcu|на лодке
trajekt|trajektom|trajekta|trajektu|на пароме
avion|avionom|aviona|avionu|на самолёте
helikopter|helikopterom|helikoptera|helikopteru|на вертолёте
kamion|kamionom|kamiona|kamionu|на грузовике
taksi|taksijem|taksija|taksiju|на такси
kajak|kajakom|kajaka|kajaku|на каяке
jedrilica|jedrilicom|jedrilice|jedrilici|на парусной яхте
rikša|rikšom|rikše|rikši|на рикше
`);

const instrumental = men.flatMap(([person, gen, dat, ins, voc, , , ruIns, ruVoc], index) => {
  const [vehicle, byVehicle, vehicleGen, vehicleLoc, ruVehicle] = transport[index];
  const [thing, acc, thingGen, thingLoc, thingIns, ruThing] = things[index];
  const title = nominative(voc);
  const [time, ruTime] = times[index];
  const [prep, , placeAcc, , , ruTo] = destinations[index];
  return [
    e(`Idem ${prep} ${placeAcc} sa ___.`, `Я иду ${ruTo} с ${ruIns}.`, ins, [person, gen, dat], 'Sa в значении совместности употребляется с творительным падежом.', person),
    e(`${time} sam stigao do odredišta ___.`, `${ruTime} я добрался до места назначения ${ruVehicle}.`, byVehicle, [vehicle, vehicleGen, vehicleLoc], 'Средство передвижения ставится в творительном падеже без предлога.', vehicle),
    e(`___, možete li da mi pomognete? Treba da stignem ${prep} ${placeAcc}.`, `${ruVoc}, можете мне помочь? Мне нужно добраться ${ruTo}.`, title, [person, gen, dat, ins].map(form => form[0].toUpperCase() + form.slice(1)), 'В прямом обращении к человеку используется звательный падеж.', person),
    e(`Drago mi je što ste ${time.toLowerCase()} došli, ___!`, `Рад(а), что вы ${ruTime.toLowerCase()} пришли, ${ruVoc}!`, voc, [person, gen, dat, ins], 'Даже после основного предложения обращение сохраняет звательный падеж.', person),
    e(`${time} sam se poslužio ___.`, `${ruTime} я воспользовался тем, что было под рукой, и взял ${ruThing}.`, thingIns, [thing, acc, thingGen, thingLoc], 'Poslužiti se в значении «воспользоваться» требует творительного падежа.', thing),
  ];
});

const perfect = verbs.flatMap(([inf, phrase, ru, first, second, we, , , masc, fem, plural]) => {
  const forms = [masc, fem, plural, inf, first, second, we];
  return [
    e(`Juče sam ___ ${phrase} dok si ti bio na poslu.`, `Вчера, пока ты был на работе, я успел ${ru}.`, masc, forms, 'Перфект образуется из краткой формы sam и причастия. У говорящего мужчины форма мужского рода.', inf + ' · govornik je muškarac'),
    e(`Ona nije ___ ${phrase} prošle nedelje.`, `На прошлой неделе она не стала ${ru}.`, fem, forms, 'С ona причастие ставится в женском роде. В отрицании краткое je заменяется на nije.', inf),
    e(`Oni su ___ ${phrase} dok su imali vremena.`, `Пока было время, они успели ${ru}.`, plural, forms, 'С oni причастие в перфекте принимает форму мужского рода множественного числа.', inf),
    e(`Juče ___ ${plural} ${phrase} zajedno.`, `Вчера мы успели вместе ${ru}.`, 'smo', ['sam', 'ste', 'su'], 'С mi в перфекте употребляется краткая форма smo.', 'Prvo lice množine'),
    e(`Da li ste juče ___ ${phrase}?`, `Вчера вы успели ${ru}?`, plural, forms, 'При обращении к группе мужчин или смешанной группе используется форма множественного числа на -li.', inf + ' · obraćanje mešovitoj grupi'),
  ];
});

const future = verbs.flatMap(([inf, phrase, ru, first, second, we, you, they]) => {
  const separate = inf.endsWith('ći');
  const initial = separate ? inf[0].toUpperCase() + inf.slice(1) + ' ću'
    : inf[0].toUpperCase() + inf.slice(1, -2) + 'ću';
  return [
    e(`___ ${phrase} posle sastanka.`, `После встречи я буду ${ru}.`, initial, ['Ću ' + inf, separate ? 'Iću' : inf + 'ću', initial.replace(/ću$/, 'će')], 'Если инфинитив на -ti предшествует вспомогательной форме, она сливается с основой. У инфинитивов на -ći форма пишется отдельно.', 'Prvo lice jednine · futur I'),
    e(`Ja ću sutra ___ ${phrase}.`, `Завтра я буду ${ru}.`, inf, [first, second, you], 'После вынесенной вперёд формы ću употребляется полный инфинитив.', 'Futur I'),
    e(`Mi ___ sutra ${inf} ${phrase}. Plan se promenio.`, `Завтра мы не будем ${ru}. Планы изменились.`, 'nećemo', ['neću', 'nećete', 'nećeš'], 'С mi отрицательная форма будущего времени — nećemo. Она пишется слитно.'),
    e(`Hoćete li ___ ${phrase} posle podne?`, `Вы будете ${ru} после обеда?`, inf, [we, you, they], 'В вопросе о будущем hoćete li сочетается с инфинитивом.', 'Futur I'),
    e(`Oni ___ ${inf} ${phrase} kad se vrate.`, `Они будут ${ru}, когда вернутся.`, 'će', ['ću', 'ćeš', 'ćete'], 'С oni в futur I употребляется вспомогательная форма će.'),
  ];
});

const questionWords = rows(`
Gde|se nalazi najbliža apoteka|U ovoj ulici.|Где находится ближайшая аптека? На этой улице.
Kada|kreće autobus|U osam ujutru.|Когда отправляется автобус? В восемь утра.
Kako|se zoveš|Zovem se Ana.|Как тебя зовут? Меня зовут Ана.
Koliko|košta karta|Dve stotine dinara.|Сколько стоит билет? Двести динаров.
Zašto|si došla ranije|Zato što imam sastanak.|Почему ты пришла раньше? Потому что у меня встреча.
Ko|je poslao poruku|Naš kolega.|Кто отправил сообщение? Наш коллега.
Kome|si dao ključ|Komšiji.|Кому ты дал ключ? Соседу.
Šta|čitaš|Roman.|Что ты читаешь? Роман.
Gde|ste parkirali auto|Ispred hotela.|Где вы припарковали машину? Перед гостиницей.
Kada|ćete se vratiti|U ponedeljak.|Когда вы вернётесь? В понедельник.
Kako|ideš na posao|Autobusom.|Как ты добираешься до работы? На автобусе.
Koliko|imaš braće|Dva brata.|Сколько у тебя братьев? Два брата.
Zašto|ne jedeš kolač|Zato što nisam gladan.|Почему ты не ешь пирожное? Потому что я не голоден.
Ko|je otvorio prozor|Moj brat.|Кто открыл окно? Мой брат.
Kome|šalješ poklon|Prijateljici.|Кому ты отправляешь подарок? Подруге.
Šta|crtate na tabli|Mapu grada.|Что вы рисуете на доске? Карту города.
Gde|ste se upoznali|Na fakultetu.|Где вы познакомились? На факультете.
Kada|počinje predstava|Za pola sata.|Когда начинается спектакль? Через полчаса.
Kako|ćemo to popraviti|Uz pomoć majstora.|Как мы это починим? С помощью мастера.
`);

const negation = verbs.flatMap(([inf, phrase, ru, first, second, we, you, they], index) => {
  const [question, sentence, response, questionRu] = questionWords[index];
  const [, personAcc, , , , ruPerson] = men[index];
  return [
    e(`___ često ${you} ${phrase}? — Da, često.`, `Вы часто предпочитаете ${ru}? Да, часто.`, 'Da li', ['Da ne', 'Ili da', 'Li da'], 'Da li вводит общий вопрос, на который можно ответить da или ne.'),
    e(`___ ${sentence}? — ${response}`, questionRu, question, ['Gde', 'Ko', 'Kada', 'Zašto', 'Kako', 'Koliko', 'Kome', 'Šta'], 'Вопросительное слово определяется типом ответа: место, время, причина, адресат и так далее.'),
    e(`Ja danas ___ ${first} ${phrase}.`, `Сегодня я не буду ${ru}.`, 'ne', ['nemam', 'nisam', 'nije'], 'Обычное отрицание настоящего времени пишется отдельно от смыслового глагола.'),
    e(`Danas ___ vremena da ${we} ${phrase}.`, `Сегодня у нас нет времени, чтобы ${ru}.`, 'nemamo', ['ne imamo', 'nismo', 'nećemo'], 'У imati отрицательная форма первого лица множественного числа — nemamo.', 'Prvo lice množine'),
    e(`Poznajete li ${personAcc}? — Da, dobro ___ poznajemo.`, `Вы знаете ${ruPerson}? Да, мы его хорошо знаем.`, 'ga', ['mu', 'je', 'ih'], 'Краткое ga — винительный падеж мужского рода единственного числа; poznajemo отвечает на вопрос «кого?».'),
  ];
});

const pairs = rows(`
čitati|pročitati|čitam|pročitam|knjigu|читать книгу|прочитать книгу
pisati|napisati|pišem|napišem|pismo|писать письмо|написать письмо
kupovati|kupiti|kupujem|kupim|kartu|покупать билет|купить билет
učiti|naučiti|učim|naučim|pesmu|учить песню|выучить песню
završavati|završiti|završavam|završim|projekat|доделывать проект|закончить проект
otvarati|otvoriti|otvaram|otvorim|prozor|открывать окно|открыть окно
zatvarati|zatvoriti|zatvaram|zatvorim|vrata|закрывать дверь|закрыть дверь
gledati|pogledati|gledam|pogledam|snimak|смотреть запись|посмотреть запись
slušati|poslušati|slušam|poslušam|poruku|слушать сообщение|прослушать сообщение
piti|popiti|pijem|popijem|čašu vode|пить воду из стакана|выпить стакан воды
jesti|pojesti|jedem|pojedem|sendvič|есть бутерброд|съесть бутерброд
prati|oprati|perem|operem|tanjir|мыть тарелку|вымыть тарелку
praviti|napraviti|pravim|napravim|kolač|делать пирог|сделать пирог
spremati|spremiti|spremam|spremim|ručak|готовить обед|приготовить обед
slati|poslati|šaljem|pošaljem|izveštaj|отправлять отчёт|отправить отчёт
uzimati|uzeti|uzimam|uzmem|lek|принимать лекарство|принять лекарство
vraćati|vratiti|vraćam|vratim|knjigu u biblioteku|возвращать книгу в библиотеку|вернуть книгу в библиотеку
donositi|doneti|donosim|donesem|paket|приносить посылку|принести посылку
prodavati|prodati|prodajem|prodam|bicikl|продавать велосипед|продать велосипед
`);

const aspect = pairs.flatMap(([process, result, firstProcess, firstResult, phrase, ruProcess, ruResult]) => {
  const forms = [process, result, firstProcess, firstResult];
  return [
    e(`Moram da ___ ${phrase} do večeras.`, `До вечера мне нужно ${ruResult}.`, firstResult, forms, 'После da нужна личная форма. Совершенный вид подчёркивает результат к сроку.', 'Svršeni vid · prvo lice jednine'),
    e(`Obično počinjem da ___ ${phrase} ujutru.`, `Обычно я начинаю ${ruProcess} утром.`, firstProcess, forms, 'После počinjem da нужен глагол несовершенного вида в личной форме, поскольку речь идёт о начале процесса.', 'Nesvršeni vid · prvo lice jednine'),
    e(`Još uvek nisam uspeo da ___ ${phrase}.`, `Мне до сих пор не удалось ${ruResult}.`, firstResult, forms, 'В сочетании uspeti da речь идёт о достижении результата. После da ставится личная форма.', 'Svršeni vid · prvo lice jednine'),
    e(`Sutra ću ___ ${phrase} kad se vratim.`, `Когда я вернусь завтра, собираюсь ${ruResult}.`, result, forms, 'После ću без da употребляется инфинитив. Здесь указан будущий результат.', 'Svršeni vid · infinitiv'),
    e(`Nastavljam da ___ ${phrase} i posle pauze.`, `После перерыва продолжу ${ruProcess}.`, firstProcess, forms, 'Nastavljam da описывает продолжение процесса, поэтому нужен несовершенный вид и личная форма.', 'Nesvršeni vid · prvo lice jednine'),
  ];
});

export const serbianVariants = {
  present, gender, accusative, genitive, 'dative-locative': dativeLocative,
  'instrumental-vocative': instrumental, perfect, future, negation, aspect,
};
