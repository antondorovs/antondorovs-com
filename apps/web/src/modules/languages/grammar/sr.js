import { grammarTopic } from '../grammarTopics.js';
import { expandTopics } from './variants.js';
import { serbianVariants } from './srVariants.js';

export default expandTopics([
  grammarTopic("present", "Настоящее время и глагол «быть»", [
    {
      heading: "Как сказать, кто вы",
      explanation: "Для глагола biti запомните краткие формы по лицам. В единственном числе это sam, si, je, во множественном smo, ste, su. Краткая форма обычно занимает вторую позицию.",
      example: ["Mi ", "smo", " studenti."],
      translation: "Мы студенты.",
    },
    {
      heading: "Как назвать действие",
      explanation: "Окончание показывает, кто выполняет действие. Поэтому личное местоимение можно опустить. Сравните radim, radiš и radimo.",
      example: ["", "Radimo", " od kuće."],
      translation: "Мы работаем из дома.",
    },
  ], [
      ["Ja ___ iz Srbije.","Я из Сербии.","sam","si | smo | su","Для ja нужна краткая форма sam."],
      ["Mi ___ sada kod kuće.","Мы сейчас дома.","smo","sam | ste | su","Форма biti для mi — smo."],
      ["Oni ___ srpski na poslu.","Они говорят по-сербски на работе.","govore","govorimo | govorite | govori","Для oni у govoriti форма govore."],
      ["Ti ___ veoma brzo.","Ты говоришь очень быстро.","govoriš","govorim | govore | govorimo","У govoriti с ti форма govoriš."],
      ["Da li vi ___ ovde?","Вы здесь живёте?","živite","živimo | žive | živim","С vi нужна форма živite."],
  ]),
  grammarTopic("gender", "Род и согласование", [
    {
      heading: "Мужской и женский род",
      explanation: "В именительном падеже прилагательное меняется вместе с существительным. Сравните nov stan и nova kuća. В женском роде обычно появляется -a.",
      example: ["Ovo je ", "nova", " kuća."],
      translation: "Это новый дом.",
    },
    {
      heading: "Средний род",
      explanation: "Для среднего рода характерно окончание -o или -e. Сравните novo selo и veliko more.",
      example: ["Ovo je ", "novo", " selo."],
      translation: "Это новое село.",
    },
  ], [
      ["Ovo je ___ knjiga.","Это новая книга.","nova","nov | novo | novi","Knjiga женского рода, поэтому nova."],
      ["Ovo je ___ selo.","Это маленькое село.","malo","mali | mala | male","Selo среднего рода, прилагательное принимает -o."],
      ["To je ___ most.","Это старый мост.","stari","stara | staro | stare","Most мужского рода. Здесь подходит stari."],
      ["Ovo su ___ knjige.","Это новые книги.","nove","novi | nova | novo","В именительном множественного числа женского рода нужно nove."],
      ["Ovo je ___ pitanje.","Это трудный вопрос.","teško","teška | težak | teške","Pitanje среднего рода. Здесь нужна форма teško."],
  ]),
  grammarTopic("accusative", "Винительный падеж", [
    {
      heading: "Слова на -a",
      explanation: "Для прямого дополнения задайте вопрос «кого?» или «что?». У существительных женского рода на -a окончание в единственном числе обычно меняется на -u.",
      example: ["Čitam ", "knjigu", "."],
      translation: "Я читаю книгу.",
    },
    {
      heading: "Одушевлённые слова мужского рода",
      explanation: "Если речь о человеке или животном, форма часто совпадает с родительным падежом. Сравните vidim brata и vidim grad.",
      example: ["Čekam ", "brata", "."],
      translation: "Я жду брата.",
    },
  ], [
      ["Čitam ___.","Я читаю книгу.","knjigu","knjiga | knjizi | knjigom","Knjigu — винительный единственного числа от knjiga."],
      ["Vidim ___.","Я вижу брата.","brata","brat | brate | bratom","У одушевлённого brat винительный имеет форму brata."],
      ["Kupujem ___.","Я покупаю хлеб.","hleb","hleba | hlebe | hlebom","У неодушевлённого hleb винительный совпадает с именительным."],
      ["Idemo u ___.","Мы идём в школу.","školu","školi | škole | školom","При движении к цели u требует винительного."],
      ["Tražim ovu ___.","Я ищу эту улицу.","ulicu","ulica | ulici | ulicom","После tražiti прямое дополнение стоит в винительном."],
  ]),
  grammarTopic("genitive", "Родительный падеж", [
    {
      heading: "После предлога",
      explanation: "После od, iz, bez и kod ставьте родительный падеж. Например, voda превращается в vode, а grad в grada.",
      example: ["Pijem čaj ", "bez šećera", "."],
      translation: "Я пью чай без сахара.",
    },
    {
      heading: "Количество",
      explanation: "После названия меры или ёмкости родительный падеж показывает, что именно мы отмеряем. В этом примере молоко стоит в форме mleka.",
      example: ["Treba mi čaša ", "mleka", "."],
      translation: "Мне нужен стакан молока.",
    },
  ], [
      ["Dolazim iz ___.","Я приезжаю из города.","grada","grad | gradu | gradom","После iz требуется родительный падеж."],
      ["Pijem kafu bez ___.","Я пью кофе без молока.","mleka","mleko | mleku | mlekom","Предлог bez требует родительного. От mleko получается mleka."],
      ["Ovo je jedna čaša ___.","Это один стакан воды.","vode","vodu | vodom | vodi","Вода обозначает содержимое стакана. Форма родительного — vode."],
      ["Idem kod ___.","Я иду к другу.","prijatelja","prijatelj | prijatelju | prijateljem","После kod нужен родительный даже при движении."],
      ["Ovo je torba moje ___.","Это сумка моей сестры.","sestre","sestra | sestri | sestrom","Принадлежность выражена родительным падежом — moje sestre."],
  ]),
  grammarTopic("dative-locative", "Дательный и предложный падежи", [
    {
      heading: "Кому",
      explanation: "Дательный падеж показывает адресата. У слова sestra в единственном числе окончание -a меняется на -i.",
      example: ["Pišem ", "sestri", " poruku."],
      translation: "Я пишу сестре сообщение.",
    },
    {
      heading: "Где или о ком",
      explanation: "После u и na при указании места, а также после o при указании темы требуется местный падеж. Его форма часто совпадает с дательным.",
      example: ["Pričamo ", "o sestri", "."],
      translation: "Мы говорим о сестре.",
    },
  ], [
      ["Dajem poklon ___.","Я даю подарок другу.","prijatelju","prijatelj | prijatelja | prijateljem","Адресат глагола dati ставится в дательном падеже."],
      ["Živim u ___.","Я живу в Белграде.","Beogradu","Beograd | Beograda | Beogradom","На вопрос gde? после u употребляется предложный падеж."],
      ["Razgovaramo o ___.","Мы говорим о фильме.","filmu","film | filma | filmom","Предлог o для обозначения темы требует предложного падежа."],
      ["Deca su u ___.","Дети в школе.","školi","školu | škola | školom","Здесь u показывает местонахождение. Нужна форма školi."],
      ["Pišem pismo ___.","Я пишу письмо сестре.","sestri","sestru | sestra | sestrom","Sestri отвечает на вопрос komu? Это дательный падеж."],
  ]),
  grammarTopic("instrumental-vocative", "Творительный и звательный падежи", [
    {
      heading: "Чем",
      explanation: "Для инструмента или транспорта используйте творительный падеж без предлога. У многих слов мужского рода появляется -om или -em.",
      example: ["Putujem ", "vozom", "."],
      translation: "Я еду поездом.",
    },
    {
      heading: "С кем",
      explanation: "Когда называете спутника, добавьте s или sa перед творительным падежом.",
      example: ["Putujem ", "sa sestrom", "."],
      translation: "Я еду с сестрой.",
    },
    {
      heading: "К кому обращаются",
      explanation: "В прямом обращении используйте звательный падеж. Например, profesor превращается в profesore. Обращение отделите запятой.",
      example: ["", "Profesore", ", imam pitanje."],
      translation: "Профессор, у меня вопрос.",
    },
  ], [
      ["Putujem ___.","Я еду поездом.","vozom","voz | voza | vozu","Средство передвижения ставится в творительном без предлога."],
      ["Idem u bioskop sa ___.","Я иду в кино с сестрой.","sestrom","sestre | sestri | sestru","Спутник после sa ставится в творительном падеже."],
      ["Pišem ___.","Я пишу карандашом.","olovkom","olovka | olovci | olovku","Инструмент действия обозначается творительным падежом."],
      ["Dobro jutro, ___!","Доброе утро, профессор!","profesore","profesor | profesora | profesorom","При обращении используется звательный падеж."],
      ["Dođi ovamo, ___!","Подойди сюда, друг!","prijatelju","prijatelj | prijatelja | prijateljem","У prijatelj звательная форма — prijatelju."],
  ]),
  grammarTopic("perfect", "Прошедшее время", [
    {
      heading: "Кто совершил действие",
      explanation: "Соедините краткую форму biti с причастием. О мужчине скажут radio sam, о женщине radila sam. Если причастие стоит первым, краткая форма следует за ним.",
      example: ["Ana je ", "radila", " juče."],
      translation: "Ана вчера работала.",
    },
    {
      heading: "Несколько человек",
      explanation: "Во множественном числе с mi нужна форма smo. Для группы мужчин или смешанной группы подойдёт -li, для группы женщин -le.",
      example: ["Ana i Mila ", "su radile", " zajedno."],
      translation: "Ана и Мила работали вместе.",
    },
  ], [
      ["Juče ___ čitala knjigu.","Вчера я читала книгу.","sam","si | smo | su","Сам говорящий использует форму sam. Čitala показывает женский род."],
      ["Ana je juče ___.","Ана вчера работала.","radila","radio | radili | radile","Подлежащее Ana требует причастия женского рода radila."],
      ["Mi ___ stigli na vreme.","Мы приехали вовремя.","smo","ste | su | sam","В первом лице множественного числа используется smo."],
      ["Petar je ___ doma.","Петар пришёл домой.","došao","došla | došli | došle","Для подлежащего мужского рода в единственном числе нужна форма došao."],
      ["One su ___ novine.","Они читали газету.","čitale","čitao | čitala | čitali","One соответствует женскому роду множественного числа, поэтому čitale."],
  ]),
  grammarTopic("future", "Будущее время", [
    {
      heading: "Сначала краткая форма",
      explanation: "После подлежащего поставьте ću, ćeš, će, ćemo, ćete или će и добавьте инфинитив. Краткая форма зависит от лица.",
      example: ["Mi ", "ćemo raditi", " sutra."],
      translation: "Мы будем работать завтра.",
    },
    {
      heading: "Сначала глагол на -ti",
      explanation: "Уберите -ti и присоедините краткую форму к основе. Так из raditi и ćemo получается radićemo.",
      example: ["", "Radićemo", " sutra."],
      translation: "Мы будем работать завтра.",
    },
    {
      heading: "Глаголы на -ći",
      explanation: "У глаголов вроде doći и reći инфинитив сохраняется. Следующая за ним краткая форма пишется отдельно.",
      example: ["", "Doći ću", " sutra."],
      translation: "Я приду завтра.",
    },
  ], [
      ["Sutra ___ raditi od kuće.","Завтра я буду работать из дома.","ću","ćeš | ćemo | ćete","Для первого лица единственного числа используется ću."],
      ["Marija ___ pisati večeras.","Мария будет писать сегодня вечером.","će","ću | ćeš | ćemo","В третьем лице единственного числа нужна форма će."],
      ["Mi ___ doći posle ručka.","Мы придём после обеда.","ćemo","ću | ćete | ćeš","Mi соответствует ćemo."],
      ["___ sutra.","Я буду работать завтра.","Radiću","Raditi ću | Raditi ću se | Radim ću","Если краткая форма стоит после raditi, нормативная сербская форма — radiću."],
      ["___ večeras.","Я приду сегодня вечером.","Doći ću","Doćiću | Doću | Doći ćete","Инфинитив на -ći сохраняется целиком и отделён от ću пробелом."],
  ]),
  grammarTopic("negation", "Вопросы, отрицание и краткие формы", [
    {
      heading: "Как спросить",
      explanation: "Для вопроса, на который можно ответить «да» или «нет», поставьте da li перед личной формой глагола.",
      example: ["", "Da li", " govoriš srpski?"],
      translation: "Ты говоришь по-сербски?",
    },
    {
      heading: "Как ответить отрицательно",
      explanation: "С большинством глаголов ne пишется отдельно. У biti, imati и hteti особые формы отрицания. В первом лице это nisam, nemam и neću.",
      example: ["Danas ", "nemam", " vremena."],
      translation: "Сегодня у меня нет времени.",
    },
  ], [
      ["Da ___ govoriš srpski?","Ты говоришь по-сербски?","li","se | sam | ne","Вопрос начинается с конструкции da li."],
      ["Ja ___ iz Beograda.","Я не из Белграда.","nisam","ne sam | nisam se | nismo","Отрицательная форма biti с ja — nisam."],
      ["Mi ___ vremena.","У нас нет времени.","nemamo","ne imamo | nemate | nemaju","Отрицательная форма imati для mi — nemamo."],
      ["On ___ razume pitanje.","Он не понимает вопрос.","ne","li | sam | se","С razume частица ne пишется отдельно."],
      ["Ja sutra ___ raditi.","Я завтра не буду работать.","neću","ne ću | nećeš | nećemo","Отрицательная форма будущего первого лица — neću."],
  ]),
  grammarTopic("aspect", "Вид глагола и конструкция с союзом", [
    {
      heading: "Процесс или привычка",
      explanation: "Несовершенный вид подходит для повторяющегося занятия или процесса. Čitati описывает само чтение.",
      example: ["Svako veče ", "čitam", " knjigu."],
      translation: "Каждый вечер я читаю книгу.",
    },
    {
      heading: "Результат",
      explanation: "Совершенный вид подчёркивает достижение результата. После želim, mogu и moram часто используют da и личную форму глагола. Pročitam означает, что книга будет прочитана целиком.",
      example: ["Želim ", "da pročitam", " ovu knjigu do petka."],
      translation: "Я хочу прочитать эту книгу к пятнице.",
    },
  ], [
      ["Volim da ___ knjige.","Я люблю читать книги.","čitam","čitaš | čitamo | čitate","После da при подлежащем ja нужна форма čitam."],
      ["Moraš da ___ ovaj zadatak do večeras.","Ты должен закончить это задание к вечеру.","završiš","završim | završimo | završite","Нужен результат к сроку. Završiš — форма совершенного završiti для ti."],
      ["Obično ___ po dva sata uveče.","Обычно я читал по два часа вечером.","sam čitao","si čitao | smo čitali | sam pročitao","Обозначено регулярное чтение в течение двух часов. Подходит несовершенное čitati."],
      ["Juče sam ___ celu knjigu do kraja.","Вчера я дочитал всю книгу до конца.","pročitao","pročitala sam | pročitamo | pročitati","Pročitati обозначает достижение результата. После sam здесь нужно причастие прочитал."],
      ["Ona želi da ___ ranije.","Она хочет прийти раньше.","dođe","dođem | dođeš | dođu","В конструкции da + настоящее время подлежащее ona требует dođe."],
  ]),
], serbianVariants);
