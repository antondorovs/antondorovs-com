import { wordGoals } from '../english/daily.js';

export function trainerGuide(copy, count) {
  const { lang, ratings: { Again, Hard, Good, Easy } } = copy;
  const number = new Intl.NumberFormat(lang);
  const size = number.format(count);
  const goals = new Intl.ListFormat(lang, { type: 'disjunction' }).format(wordGoals.map(value => number.format(value)));

  switch (lang) {
    case 'ru': {
      const unit = { one: 'слово или выражение', few: 'слова и выражения', many: 'слов и выражений' }[new Intl.PluralRules(lang).select(count)];
      return {
        words: 'Как учить слова', grammar: 'Как заниматься грамматикой', settings: 'Настроить занятия',
        size: `${size} ${unit}`,
        practice: 'Попробуйте вспомнить перевод до того, как посмотрите на варианты. Каждое слово нужно перевести в обе стороны. Так вы учитесь и узнавать его в речи, и вспоминать, когда хотите что-то сказать.',
        ratings: `После ответа оцените, легко ли вы вспомнили слово. Если выбрать «${Again}» или «${Hard}», карточка вернётся в этом же занятии. После «${Again}» она обычно появляется раньше. Чтобы закрепить слово, выберите «${Good}» или «${Easy}» в обоих направлениях. После нескольких трудных попыток понадобится несколько удачных.`,
        schedule: 'Занимайтесь понемногу каждый день. Карточки перемешиваются, а тренажёр учитывает историю оценок. Сложные слова попадаются чаще. По мере того как вы запоминаете их, они возвращаются реже.',
        options: `Для каждого языка можно выбрать голос и дневную цель — ${goals} слов. Автоматическую озвучку можно отключить.`,
        register: 'Зарегистрируйтесь, чтобы сохранять историю оценок в аккаунте и продолжать занятия на разных устройствах. Без входа история хранится только в этом браузере.',
        instructions: [
          'Выберите тему, которую хотите подтянуть. Прочитайте предложение и попробуйте вставить пропущенное слово, прежде чем смотреть на варианты.',
          'Динамик прочитает предложение с паузой на месте пропуска. Рядом можно открыть перевод или заглянуть в правило текущей темы.',
          'После ошибки попробуйте ещё раз. Когда ответите правильно, прочитайте объяснение и произнесите предложение целиком. В статистике учитывается первая попытка.',
          'В конце занятия откройте результаты и разберите ошибки. Повторите ту же тему, чтобы закрепить правило, или выберите другую из списка.',
        ],
      };
    }
    case 'fr': return {
      words: 'Comment réviser les mots', grammar: 'Comment travailler la grammaire', settings: 'Régler les séances',
      size: `${size} mots et expressions`,
      practice: 'Essayez de retrouver la traduction avant de regarder les choix. Traduire dans les deux sens aide à reconnaître les mots et à les retrouver quand vous parlez.',
      ratings: `Évaluez chaque réponse. Avec « ${Again} » ou « ${Hard} », le mot revient pendant la séance, généralement plus vite avec « ${Again} ». Visez « ${Good} » ou « ${Easy} » dans les deux sens. Plusieurs essais difficiles demandent plusieurs réussites.`,
      schedule: 'Révisez un peu chaque jour. Les cartes sont mélangées selon vos évaluations. Les mots difficiles reviennent plus souvent, puis de moins en moins à mesure que vous les maîtrisez.',
      options: `Pour chaque langue, choisissez une voix et un objectif de ${goals} mots par jour. Vous pouvez désactiver la lecture automatique.`,
      register: 'Créez un compte pour retrouver vos évaluations sur tous vos appareils. Sans connexion, elles restent dans ce navigateur.',
      instructions: [
        'Choisissez un thème à travailler et complétez la phrase de tête avant de regarder les choix.',
        'Le haut-parleur lit la phrase avec une pause à la place du mot manquant. Les boutons voisins affichent la traduction et la règle du thème.',
        'En cas d’erreur, réessayez. Après la bonne réponse, lisez l’explication et répétez la phrase entière. Seul le premier essai compte pour les statistiques.',
        'Consultez le bilan et revoyez vos erreurs. Reprenez ce thème pour consolider vos acquis ou choisissez-en un autre dans la liste.',
      ],
    };
    case 'sr-Latn': return {
      words: 'Kako učiti reči', grammar: 'Kako vežbati gramatiku', settings: 'Podesi vežbanje',
      size: `Broj reči i izraza — ${size}`,
      practice: 'Pokušaj da se setiš prevoda pre nego što pogledaš ponuđene odgovore. Prevođenje u oba smera pomaže ti da prepoznaš reč i da je upotrebiš u razgovoru.',
      ratings: `Oceni svaki odgovor. Uz „${Again}“ ili „${Hard}“ reč se vraća tokom vežbanja, obično ranije uz „${Again}“. Cilj je „${Good}“ ili „${Easy}“ u oba smera. Posle više teških pokušaja trebaće ti više uspešnih ponavljanja.`,
      schedule: 'Vežbaj pomalo svakog dana. Kartice se mešaju, a izbor zavisi od tvojih ocena. Teže reči se pojavljuju češće, a kako ih usvajaš, sve ređe.',
      options: `Za svaki jezik možeš da izabereš glas i dnevni cilj od ${goals} reči. Automatski zvuk možeš da isključiš.`,
      register: 'Registruj se da sačuvaš istoriju ocena i nastaviš vežbanje na drugim uređajima. Bez prijave ocene ostaju samo u ovom pregledaču.',
      instructions: [
        'Izaberi temu koju želiš da uvežbaš. Dopuni rečenicu u sebi pre nego što pogledaš odgovore.',
        'Zvučnik čita rečenicu sa pauzom na mestu koje treba dopuniti. Pored njega možeš da otvoriš prevod ili pravilo za ovu temu.',
        'Ako pogrešiš, pokušaj ponovo. Posle tačnog odgovora pročitaj objašnjenje i ponovi celu rečenicu. U statistiku ulazi prvi pokušaj.',
        'Na kraju pogledaj rezultate i proveri greške. Ponovi istu temu da utvrdiš pravilo ili izaberi drugu sa liste.',
      ],
    };
    case 'es': return {
      words: 'Cómo estudiar vocabulario', grammar: 'Cómo practicar gramática', settings: 'Configurar la práctica',
      size: `${size} palabras y expresiones`,
      practice: 'Intenta recordar la traducción antes de mirar las opciones. Traducir en ambas direcciones te ayuda a reconocer cada palabra y a recordarla al hablar.',
      ratings: `Valora cada respuesta. Con «${Again}» o «${Hard}», la palabra vuelve durante la sesión, normalmente antes con «${Again}». Intenta llegar a «${Good}» o «${Easy}» en ambas direcciones. Tras varios intentos difíciles, harán falta varios aciertos.`,
      schedule: 'Practica un poco cada día. Las tarjetas se mezclan y se eligen según tus valoraciones. Las palabras difíciles aparecen más a menudo y, a medida que las aprendes, cada vez menos.',
      options: `Elige una voz y una meta diaria de ${goals} palabras para cada idioma. Puedes desactivar el audio automático.`,
      register: 'Regístrate para guardar tus valoraciones y seguir practicando en otros dispositivos. Sin iniciar sesión, el historial solo se conserva en este navegador.',
      instructions: [
        'Elige un tema que quieras reforzar. Intenta completar la frase antes de mirar las opciones.',
        'El altavoz lee la frase con una pausa en el hueco. Los botones de al lado muestran la traducción y la regla del tema.',
        'Si te equivocas, inténtalo de nuevo. Cuando aciertes, lee la explicación y repite la frase completa. Solo el primer intento cuenta para las estadísticas.',
        'Al terminar, consulta los resultados y revisa tus errores. Repite el tema para afianzar la regla o elige otro de la lista.',
      ],
    };
    case 'de': return {
      words: 'So lernst du Wörter', grammar: 'So übst du Grammatik', settings: 'Übung anpassen',
      size: `${size} Wörter und Ausdrücke`,
      practice: 'Versuche, dich an die Übersetzung zu erinnern, bevor du die Antworten ansiehst. Wenn du in beide Richtungen übersetzt, erkennst du Wörter leichter und kannst sie beim Sprechen abrufen.',
      ratings: `Bewerte jede Antwort. Bei „${Again}“ oder „${Hard}“ kommt die Karte in dieser Runde wieder, bei „${Again}“ meist früher. Ziel ist „${Good}“ oder „${Easy}“ in beiden Richtungen. Nach mehreren schwierigen Versuchen brauchst du mehrere erfolgreiche Wiederholungen.`,
      schedule: 'Übe jeden Tag ein wenig. Die Karten werden gemischt und anhand deiner Bewertungen ausgewählt. Schwierige Wörter kommen häufiger dran. Je sicherer du wirst, desto seltener werden sie abgefragt.',
      options: `Wähle für jede Sprache eine Stimme und ein Tagesziel von ${goals} Wörtern. Die automatische Wiedergabe kannst du ausschalten.`,
      register: 'Registriere dich, um deine Bewertungen im Konto zu speichern und auf anderen Geräten weiterzulernen. Ohne Anmeldung bleibt dein Verlauf nur in diesem Browser.',
      instructions: [
        'Wähle ein Thema, das du vertiefen möchtest. Ergänze den Satz im Kopf, bevor du dir die Antworten ansiehst.',
        'Der Lautsprecher liest den Satz mit einer Pause an der Lücke vor. Daneben findest du die Übersetzung und die Regel zum aktuellen Thema.',
        'Versuche es nach einem Fehler erneut. Lies bei der richtigen Antwort die Erklärung und sprich den ganzen Satz nach. Für die Statistik zählt der erste Versuch.',
        'Sieh dir am Ende die Ergebnisse und deine Fehler an. Wiederhole das Thema, um die Regel zu festigen, oder wähle ein anderes aus der Liste.',
      ],
    };
    case 'zh': return {
      words: '如何学习单词', grammar: '如何练习语法', settings: '练习设置',
      size: `共 ${size} 个单词和短语`,
      practice: '先试着回想译文，再看选项。每个词都要进行双向翻译，这样既能在听到时认出它，也能在说话时想起它。',
      ratings: `每次回答后，请评价难度。选择“${Again}”或“${Hard}”后，这张卡片会在本轮再次出现，选择“${Again}”通常会更早出现。两个方向都需要达到“${Good}”或“${Easy}”。如果多次感到困难，就需要多次成功回忆。`,
      schedule: '每天练习一点。卡片会打乱顺序，系统会根据以往的评分安排复习。难记的词出现得更频繁，熟悉以后就会逐渐减少。',
      options: `每种语言都可以单独选择声音，并将每日目标设为 ${goals} 个词。你也可以关闭自动朗读。`,
      register: '注册账户即可保存评分记录，并在不同设备上继续学习。未登录时，记录只保存在当前浏览器中。',
      instructions: [
        '选择想加强的语法主题。先试着补全句子，再看选项。',
        '点击扬声器可以听到句子，空缺处会停顿。旁边的按钮可以查看翻译和当前主题的语法规则。',
        '答错后可以再试。答对后，阅读解析并跟读完整的句子。统计只计算第一次作答。',
        '练习结束后，查看结果并复习错题。你可以反复练习同一主题来巩固规则，也可以从列表中选择其他主题。',
      ],
    };
    default: return {
      words: 'How to practice vocabulary', grammar: 'How to practice grammar', settings: 'Practice settings',
      size: `${size} words and expressions`,
      practice: 'Try to recall the translation before looking at the choices. Translating each word both ways helps you recognize it when you hear it and recall it when you speak.',
      ratings: `Rate each answer. “${Again}” and “${Hard}” bring the card back in this session, usually sooner with “${Again}”. Aim for “${Good}” or “${Easy}” in both directions. Several difficult attempts take several successful reviews to clear.`,
      schedule: 'Practice a little every day. Cards are shuffled and selected using your rating history. Difficult words come up more often, then less often as you learn them.',
      options: `Choose a voice and a daily goal of ${goals} words for each language. You can turn off automatic playback.`,
      register: 'Sign up to save your ratings to your account and continue on other devices. Without signing in, your history stays in this browser.',
      instructions: [
        'Choose a topic you want to improve. Try completing the sentence before looking at the answers.',
        'The speaker reads the sentence with a pause at the gap. The buttons beside it show the translation and the rule for this topic.',
        'If you make a mistake, try again. Once you get it right, read the explanation and repeat the whole sentence aloud. Only your first attempt counts toward accuracy.',
        'Check your results and review your mistakes. Repeat the topic to reinforce the rule or choose another one from the list.',
      ],
    };
  }
}
