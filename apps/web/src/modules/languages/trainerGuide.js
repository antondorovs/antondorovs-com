import { wordGoals } from '../english/daily.js';

export function trainerGuide(copy, count = 0) {
  const { lang, ratings: { Again, Hard } } = copy;
  const number = new Intl.NumberFormat(lang);
  const size = new Intl.NumberFormat(lang, { useGrouping: 'always' }).format(count);
  const goals = new Intl.ListFormat(lang, { type: 'disjunction' }).format(wordGoals.map(value => number.format(value)));

  switch (lang) {
    case 'ru': {
      const unit = { one: 'слово или выражение', few: 'слова и выражения', many: 'слов и выражений' }[new Intl.PluralRules(lang).select(count)];
      return {
        words: 'Тренажёр слов', grammar: 'Как заниматься грамматикой', settings: 'Настроить занятия',
        intro: 'В тренажёре собраны самые часто встречающиеся слова и выражения.',
        adaptive: 'Уникальность этого тренажёра в том, что частота повторений подстраивается под вас. Если слово даётся с трудом, оно будет попадаться чаще. Чем легче вы вспоминаете перевод, тем реже вам попадается это слово. Даже хорошо знакомые слова время от времени возвращаются.',
        repetition: 'Занимайтесь понемногу каждый день. Даже короткие, но регулярные занятия могут быстро пополнить словарный запас.',
        how: 'Как заниматься?',
        size: `${size} ${unit}`,
        practice: 'Попробуйте вспомнить перевод до того, как посмотрите на варианты ответа. Каждое слово нужно перевести в обе стороны.',
        ratingPrompt: 'После ответа оцените, насколько трудно вам было вспомнить перевод.',
        ratings: {
          Again: 'Вы не вспомнили перевод или просто угадали ответ.',
          Hard: 'Вы ответили правильно, но долго думали или сомневались.',
          Good: 'Вы вспомнили перевод, немного подумав.',
          Easy: 'Вы вспомнили перевод сразу, без усилий.',
        },
        retry: `Если выбрать «${Again}» или «${Hard}», карточка вернётся в этом же занятии. После «${Again}» она обычно появляется раньше.`,
        schedule: 'Тренажёр учитывает всю историю ваших оценок, поэтому один удачный ответ не отменит прошлых трудностей.',
        options: `В зависимости от того, сколько времени вы готовы уделять занятиям, выберите ${goals} слов в день.`,
        voice: 'Можно выбрать мужской или женский голос, чередовать их в режиме «Комбо» или совсем отключить автоматическую озвучку.',
        signIn: 'Войдите в аккаунт, чтобы сохранить историю оценок и продолжать занятия на разных устройствах.',
        instructions: [
          'Выберите тему, которую хотите подтянуть. Прочитайте правила этой темы.',
          'Прочитайте предложение и попробуйте вставить пропущенное слово. Рядом с предложением можно открыть перевод.',
          'Если ошиблись, попробуйте ещё раз. Когда ответите правильно, прочитайте объяснение и произнесите предложение целиком. В статистике учитывается первая попытка.',
          'В конце занятия откройте результаты и разберите ошибки. Повторите ту же тему, чтобы закрепить правило, или выберите другую из списка.',
          'Занимайтесь понемногу каждый день. Успехов в учёбе!',
        ],
      };
    }
    case 'fr': return {
      words: 'Entraînement au vocabulaire', grammar: 'Comment travailler la grammaire', settings: 'Régler les séances',
      intro: 'Cet entraînement réunit les mots et les expressions les plus fréquents.',
      adaptive: 'La particularité de cet outil, c’est que la fréquence des révisions s’adapte à vous. Les mots qui vous posent problème reviennent plus souvent. Plus la traduction vous vient facilement, moins vous revoyez le mot. Même les mots familiers reviennent de temps en temps.',
      repetition: 'Travaillez un peu chaque jour. Même de courtes séances peuvent enrichir rapidement votre vocabulaire si vous pratiquez régulièrement.',
      how: 'Comment s’entraîner ?',
      size: `${size} mots et expressions`,
      practice: 'Essayez de retrouver la traduction avant de regarder les réponses proposées. Vous devrez traduire chaque mot dans les deux sens.',
      ratingPrompt: 'Après chaque réponse, évaluez la difficulté que vous avez eue à retrouver la traduction.',
      ratings: {
        Again: 'Vous ne vous en souveniez pas ou vous avez répondu au hasard.',
        Hard: 'Vous avez trouvé la bonne réponse, mais vous avez mis du temps ou hésité.',
        Good: 'Vous avez retrouvé la traduction après un peu de réflexion.',
        Easy: 'La traduction vous est venue immédiatement, sans effort.',
      },
      retry: `Si vous choisissez « ${Again} » ou « ${Hard} », la carte revient pendant la même séance. Elle revient généralement plus tôt après « ${Again} ».`,
      schedule: 'L’outil tient compte de toutes vos évaluations. Une seule bonne réponse n’efface donc pas les difficultés passées.',
      options: `Choisissez ${goals} mots par jour selon le temps que vous pouvez consacrer aux séances.`,
      voice: 'Vous pouvez choisir une voix masculine ou féminine, alterner les deux ou désactiver la lecture automatique.',
      signIn: 'Connectez-vous pour enregistrer vos évaluations et poursuivre vos séances sur différents appareils.',
      instructions: [
        'Choisissez le thème que vous souhaitez approfondir. Lisez les règles de ce thème.',
        'Lisez la phrase et essayez de trouver le mot manquant. Vous pouvez afficher la traduction à côté de la phrase.',
        'Si vous vous trompez, réessayez. Une fois la bonne réponse trouvée, lisez l’explication et répétez la phrase entière à voix haute. Seul le premier essai compte pour les statistiques.',
        'À la fin de la séance, consultez vos résultats et revenez sur vos erreurs. Reprenez le même thème pour consolider vos acquis ou choisissez-en un autre dans la liste.',
        'Travaillez un peu chaque jour. Bon entraînement !',
      ],
    };
    case 'sr-Latn': return {
      words: 'Vežbanje reči', grammar: 'Kako vežbati gramatiku', settings: 'Podesi vežbanje',
      intro: 'Ovde su prikupljene reči i izrazi koji se najčešće koriste.',
      adaptive: 'Ove vežbe su posebne po tome što se učestalost ponavljanja prilagođava tebi. Reči koje teško pamtiš viđaćeš češće. Što se lakše setiš prevoda, to ćeš ređe viđati tu reč. Čak se i dobro poznate reči povremeno vraćaju.',
      repetition: 'Vežbaj pomalo svakog dana. Čak i kratke, ali redovne vežbe mogu brzo da obogate tvoj rečnik.',
      how: 'Kako da vežbaš?',
      size: `${size} reči i izraza`,
      practice: 'Pokušaj da se setiš prevoda pre nego što pogledaš ponuđene odgovore. Svaku reč treba da prevedeš u oba smera.',
      ratingPrompt: 'Posle odgovora oceni koliko ti je bilo teško da se setiš prevoda.',
      ratings: {
        Again: 'Ne možeš da se setiš prevoda ili samo pogađaš.',
        Hard: 'Odgovor je tačan, ali ti je trebalo mnogo vremena ili si se dvoumio.',
        Good: 'Posle malo razmišljanja setiš se prevoda.',
        Easy: 'Odmah se setiš prevoda, bez napora.',
      },
      retry: `Ako izabereš „${Again}“ ili „${Hard}“, kartica se vraća tokom iste vežbe. Posle ocene „${Again}“ obično se vraća ranije.`,
      schedule: 'U obzir se uzimaju sve tvoje ocene, pa jedan tačan odgovor ne briše ranije teškoće.',
      options: `Izaberi ${goals} reči dnevno u zavisnosti od toga koliko vremena možeš da odvojiš za vežbanje.`,
      voice: 'Možeš da izabereš muški ili ženski glas, da ih slušaš naizmenično ili da isključiš automatsku reprodukciju.',
      signIn: 'Prijavi se da sačuvaš istoriju ocena i nastaviš da vežbaš na različitim uređajima.',
      instructions: [
        'Izaberi temu koju želiš da uvežbaš. Pročitaj pravila za tu temu.',
        'Pročitaj rečenicu i pokušaj da ubaciš reč koja nedostaje. Pored rečenice možeš da otvoriš prevod.',
        'Ako pogrešiš, pokušaj ponovo. Kada odgovoriš tačno, pročitaj objašnjenje i izgovori celu rečenicu naglas. U statistiku ulazi prvi pokušaj.',
        'Na kraju pogledaj rezultate i proveri greške. Ponovi istu temu da utvrdiš pravilo ili izaberi drugu sa liste.',
        'Vežbaj pomalo svakog dana. Srećno sa učenjem!',
      ],
    };
    case 'es': return {
      words: 'Práctica de vocabulario', grammar: 'Cómo practicar gramática', settings: 'Configurar la práctica',
      intro: 'Aquí encontrarás las palabras y expresiones más frecuentes.',
      adaptive: 'Lo que distingue a este entrenador es que adapta la frecuencia de los repasos a ti. Las palabras que te cuestan más aparecen con mayor frecuencia. Cuando te resulte más fácil recordar la traducción, las verás menos. Incluso las que ya conoces bien vuelven de vez en cuando.',
      repetition: 'Practica un poco cada día. Incluso las sesiones breves pueden ayudarte a ampliar tu vocabulario rápidamente si practicas con regularidad.',
      how: '¿Cómo se practica?',
      size: `${size} palabras y expresiones`,
      practice: 'Intenta recordar la traducción antes de mirar las opciones. Tendrás que traducir cada palabra en ambos sentidos.',
      ratingPrompt: 'Después de responder, indica cuánto te ha costado recordar la traducción.',
      ratings: {
        Again: 'No la recordabas o has acertado por casualidad.',
        Hard: 'Has acertado, pero has tardado mucho o has tenido dudas.',
        Good: 'La has recordado después de pensar un poco.',
        Easy: 'La has recordado al instante, sin esfuerzo.',
      },
      retry: `Si eliges «${Again}» o «${Hard}», la tarjeta volverá a aparecer en esta sesión. Con «${Again}» suele volver antes.`,
      schedule: 'El entrenador tiene en cuenta todo tu historial de valoraciones, así que un acierto no borra las dificultades anteriores.',
      options: `Elige entre ${goals} palabras al día según el tiempo que puedas dedicar a practicar.`,
      voice: 'Puedes elegir una voz masculina o femenina, alternar ambas o desactivar la reproducción automática.',
      signIn: 'Inicia sesión para guardar tu historial de valoraciones y seguir practicando en otros dispositivos.',
      instructions: [
        'Elige el tema que quieras reforzar. Lee las reglas de ese tema.',
        'Lee la frase e intenta completar el hueco con la palabra que falta. Puedes ver la traducción junto a la frase.',
        'Si te equivocas, inténtalo de nuevo. Cuando aciertes, lee la explicación y repite la frase completa en voz alta. Solo el primer intento cuenta para las estadísticas.',
        'Al terminar, consulta los resultados y revisa tus errores. Repite el tema para afianzar la regla o elige otro de la lista.',
        'Practica un poco cada día. ¡Mucho éxito!',
      ],
    };
    case 'de': return {
      words: 'Vokabeltrainer', grammar: 'So übst du Grammatik', settings: 'Übung anpassen',
      intro: 'Hier findest du die häufigsten Wörter und Wendungen.',
      adaptive: 'Das Besondere an diesem Trainer ist, dass er die Häufigkeit der Wiederholungen an dich anpasst. Schwierige Wörter siehst du öfter. Je leichter dir die Übersetzung einfällt, desto seltener erscheint das Wort. Auch vertraute Wörter kommen von Zeit zu Zeit wieder.',
      repetition: 'Übe jeden Tag ein wenig. Auch kurze Einheiten können deinen Wortschatz schnell erweitern, wenn du regelmäßig übst.',
      how: 'Wie übe ich?',
      size: `${size} Wörter und Ausdrücke`,
      practice: 'Versuche, dich an die Übersetzung zu erinnern, bevor du dir die Antworten ansiehst. Du übersetzt jedes Wort in beide Richtungen.',
      ratingPrompt: 'Bewerte nach jeder Antwort, wie schwer es dir gefallen ist, dich an die Übersetzung zu erinnern.',
      ratings: {
        Again: 'Dir ist die Übersetzung nicht eingefallen oder du hast nur geraten.',
        Hard: 'Du hast richtig geantwortet, aber lange überlegt oder gezweifelt.',
        Good: 'Nach kurzem Überlegen ist dir die Übersetzung eingefallen.',
        Easy: 'Du wusstest die Übersetzung sofort und ohne Mühe.',
      },
      retry: `Bei „${Again}“ oder „${Hard}“ siehst du die Karte in dieser Einheit noch einmal. Bei „${Again}“ erscheint sie meist früher.`,
      schedule: 'Der Trainer berücksichtigt alle bisherigen Bewertungen. Eine einzige richtige Antwort hebt frühere Schwierigkeiten also nicht auf.',
      options: `Wähle je nach verfügbarer Zeit ${goals} Wörter pro Tag.`,
      voice: 'Du kannst eine männliche oder weibliche Stimme wählen, beide abwechseln lassen oder die automatische Wiedergabe ausschalten.',
      signIn: 'Melde dich an, um deine Bewertungen zu speichern und auf anderen Geräten weiterzuüben.',
      instructions: [
        'Wähle ein Thema, das du vertiefen möchtest. Lies die Regeln zu diesem Thema.',
        'Lies den Satz und versuche, das fehlende Wort einzusetzen. Neben dem Satz kannst du die Übersetzung einblenden.',
        'Wenn du einen Fehler machst, versuche es noch einmal. Sobald du richtig geantwortet hast, lies die Erklärung und sprich den ganzen Satz laut aus. Für die Statistik zählt der erste Versuch.',
        'Sieh dir am Ende die Ergebnisse und deine Fehler an. Wiederhole das Thema, um die Regel zu festigen, oder wähle ein anderes aus der Liste.',
        'Übe jeden Tag ein wenig. Viel Erfolg beim Lernen!',
      ],
    };
    case 'zh': return {
      words: '词汇训练', grammar: '如何练习语法', settings: '练习设置',
      intro: '这里收录了最常见的单词和短语。',
      adaptive: '这个训练器的特点是根据你的记忆情况调整复习频率。难记的词会更常出现。等你能轻松想起译文时，这些词出现的次数就会减少。即使是已经熟悉的词，偶尔也会再次出现。',
      repetition: '每天练习一会儿。哪怕每次时间很短，只要坚持练习，也能快速扩大词汇量。',
      how: '如何练习？',
      size: `共 ${size} 个单词和短语`,
      practice: '先试着回忆译文，再看选项。每个词都需要做双向翻译。',
      ratingPrompt: '答题后，请根据回忆译文的难易程度给自己评分。',
      ratings: {
        Again: '没想起译文，或者只是碰巧猜对了。',
        Hard: '答对了，但想了很久或不太确定。',
        Good: '稍加思考就想起了译文。',
        Easy: '毫不费力，马上就想起了译文。',
      },
      retry: `选择“${Again}”或“${Hard}”后，卡片会在本次练习中再次出现。选择“${Again}”后，卡片通常会更早出现。`,
      schedule: '训练器会参考你以往的所有评分。即使这次答对了，之前遇到的困难也会计入复习安排。',
      options: `根据自己的时间，选择每天学习 ${goals} 个词。`,
      voice: '你可以选择男声、女声、男女声交替，或关闭自动播放。',
      signIn: '请登录账号以保存评分记录，方便在不同设备上继续练习。',
      instructions: [
        '选择想加强的语法主题，阅读该主题的语法规则。',
        '读一遍句子，试着填入缺少的词。你可以在句子旁查看译文。',
        '如果答错了，就再试一次。答对后，阅读解析并大声朗读完整的句子。统计只计算第一次作答。',
        '练习结束后，查看结果并复习错题。你可以重复练习同一主题来巩固规则，也可以从列表中选择其他主题。',
        '每天练习一会儿。祝你学习顺利！',
      ],
    };
    default: return {
      words: 'Vocabulary trainer', grammar: 'How to practice grammar', settings: 'Practice settings',
      intro: 'This trainer brings together the most common words and expressions.',
      adaptive: 'What makes this trainer different is how it adapts to you. Words you struggle with come up more often. As the translation gets easier to recall, you’ll see the word less often. Even familiar words return from time to time.',
      repetition: 'Practice a little every day. Even short sessions can build your vocabulary quickly if you practice regularly.',
      how: 'How do I practice?',
      size: `${size} words and expressions`,
      practice: 'Try to recall the translation before looking at the choices. You’ll translate each word in both directions.',
      ratingPrompt: 'After answering, rate how hard it was to recall the translation.',
      ratings: {
        Again: 'You couldn’t recall it or just guessed.',
        Hard: 'You got it right but took a long time or had doubts.',
        Good: 'You remembered it after a little thought.',
        Easy: 'You remembered it instantly, without effort.',
      },
      retry: `If you choose “${Again}” or “${Hard}”, the card will return in the same session. It usually comes back sooner after “${Again}”.`,
      schedule: 'The trainer uses your full rating history, so one correct answer won’t erase earlier difficulties.',
      options: `Choose ${goals} words a day based on how much time you can set aside.`,
      voice: 'You can choose a male or female voice, alternate between the two, or turn off autoplay.',
      signIn: 'Sign in to save your rating history and continue practicing on other devices.',
      instructions: [
        'Choose a topic you want to work on. Read the rules for that topic.',
        'Read the sentence and try to fill in the missing word. You can open the translation next to the sentence.',
        'If you make a mistake, try again. Once you get it right, read the explanation and say the whole sentence aloud. Only your first attempt counts toward accuracy.',
        'At the end of the session, check your results and review your mistakes. Practice the same topic again to reinforce the rule or choose another one from the list.',
        'Practice a little every day. Good luck!',
      ],
    };
  }
}
