export const privacyNotice = {
  en: {
    heading: 'Visit counts, cookies, and analytics',
    paragraphs: [
      'The site counts each full page load, including reloads, without creating a browser identifier. Aggregate daily page-load totals for the last 365 UTC days and an all-time total are stored on the site server. Hosting providers may separately process IP addresses and technical access logs to deliver and secure the site.',
      'The unique-browser counter is enabled by default. On the first visit, the site sets a first-party, Secure, HttpOnly browser cookie named advs_visitor for up to 395 days. It contains a random value; the server stores its SHA-256 hash and most recent UTC visit date for up to 395 days after that visit. Counts cover browser profiles, not people. You can disable this counter in Privacy settings on this page. When disabled, the counter stops and the site requests deletion of this browser’s cookie and stored hash; the all-time aggregate remains. If deletion fails, the request is retried on a later page load while the counter stays disabled.',
      'Google Analytics, Yandex Metrica, Yandex Webvisor, and Microsoft Clarity also load by default, before you make a choice. These providers can receive page URLs, browser and device details, approximate location, clicks, scrolling, session information, cookies, and similar identifiers. Webvisor and Clarity may replay page interactions. They can process data outside your country according to their own policies. You can turn each service off in Privacy settings or use Decline all to turn off every optional service.',
      'The Privacy settings button opens the panel. Customize opens individual switches showing your current selection. Save selection applies changes. Accept all enables every service. The × button only closes the panel without changing your selection. Your selection and its date are saved in localStorage and in the first-party advs_privacy_choice preference cookie for up to 395 days. This preference cookie contains settings and a timestamp, not a visitor identifier. A change is applied only if it can be saved in at least one of these places; otherwise the previous settings remain active. With no saved selection, all optional services are enabled. Theme and language preferences are also stored locally when selected. Disabling analytics prevents future loading after the page reloads; data already sent to a provider remains subject to its retention rules, and existing provider cookies may remain until removed in your browser. For privacy questions or data requests, use the contact links on the site.',
      'The site serves its own fonts.',
    ],
  },
  ru: {
    heading: 'Счётчики посещений, cookie и аналитика',
    paragraphs: [
      'Сайт считает каждую полную загрузку страницы, включая обновления, без присвоения номера браузеру. На сервере хранятся суммарные значения по дням UTC за последние 365 дней и общий итог. Хостинг может отдельно обрабатывать IP-адреса и технические журналы для работы и защиты сайта.',
      'Счётчик уникальных браузеров включён по умолчанию. При первом посещении сайт создаёт собственную защищённую cookie advs_visitor со случайным номером на срок до 395 дней. Сервер хранит хеш SHA-256 этого номера и дату последнего посещения по UTC не дольше 395 дней после него. Считаются браузерные профили, а не люди. Этот счётчик можно отключить в настройках конфиденциальности на этой странице. При отключении счётчик останавливается, а сайт запрашивает удаление cookie этого браузера и сохранённого хеша; общий итог за всё время остаётся. Если удалить их не удалось, сайт повторит запрос при следующей загрузке страницы, а счётчик останется отключённым.',
      'Google Analytics, Яндекс.Метрика, Яндекс.Вебвизор и Microsoft Clarity тоже запускаются по умолчанию, до какого-либо выбора посетителя. Эти сервисы могут получать адреса страниц, сведения о браузере и устройстве, примерное местоположение, клики, прокрутку, данные сеансов, cookies и похожие идентификаторы. Вебвизор и Clarity могут воспроизводить действия на странице. Провайдеры могут обрабатывать данные за пределами вашей страны по своим правилам. Каждый сервис можно отключить в настройках конфиденциальности, а кнопка «Отменить всё» отключает всё необязательное.',
      'Кнопка «Настройки конфиденциальности» открывает панель. «Настроить» показывает отдельные переключатели с текущим выбором. «Сохранить выбор» применяет изменения. «Принять всё» включает все сервисы. Крестик только закрывает панель без изменения выбора. Выбор и его дата сохраняются в localStorage и в собственной служебной cookie advs_privacy_choice на срок до 395 дней. Эта cookie содержит только настройки и время сохранения, но не идентификатор посетителя. Изменение применяется, только если его удалось сохранить хотя бы в одном из этих мест; иначе продолжают действовать предыдущие настройки. Если сохранённого выбора нет, все необязательные сервисы включены. Выбранные язык и тема тоже сохраняются локально. Отключение аналитики прекращает её загрузку после перезагрузки страницы; ранее переданные данные остаются у провайдеров по их правилам, а уже созданные ими cookies могут сохраняться до удаления в браузере. По вопросам конфиденциальности и данным воспользуйтесь контактными ссылками на сайте.',
      'Шрифты загружаются с самого сайта.',
    ],
  },
};

export const accountPrivacyNotice = {
  en: {
    title: 'Accounts, game records, and language practice',
    lastUpdated: 'Last updated: 14 December 2026',
    paragraphs: [
      'When you create an account, the site stores your nickname, any name, country, email or phone number you provide, a password hash, and the dates of registration and the last successful sign-in. Your contact details are private. You can edit your details or delete your account and records in Profile.',
      'Sign-in uses an essential first-party cookie with a random session identifier, valid for up to 14 days. The server stores a hash of the identifier, its expiry and revocation status. Sign-in works with optional analytics disabled. The site uses short-lived, hashed identifiers to limit repeated requests and keeps an audit entry for each administrator password reset.',
      'Guest records stay in your browser. Games started while signed in can save your best score and the date you achieved it to your account. The public rankings display the top three players’ nicknames, scores and any country flags they chose. Previous guest scores stay in the browser after you sign in.',
      'When you practice words while signed in, the language, word, rating, and date are saved to your account to personalize future practice. This history is private and is deleted with the account. Guest practice stays in the browser.',
    ],
  },
  ru: {
    title: 'Аккаунты, рекорды и языковые тренажёры',
    lastUpdated: 'Последнее обновление: 14 декабря 2026 года',
    paragraphs: [
      'При регистрации сайт хранит ник, указанные вами имя, страну, почту или телефон, хеш пароля, дату регистрации и дату последнего успешного входа. Контактные данные видны в профиле. Там можно изменить данные или удалить аккаунт вместе с рекордами.',
      'Для входа используется обязательная cookie сайта со случайным идентификатором сессии сроком до 14 дней. Сервер хранит хеш идентификатора, срок действия и сведения об отзыве сессии. Вход работает и при отключённой необязательной аналитике. Сайт ограничивает частоту запросов с помощью краткосрочных хешированных идентификаторов и фиксирует факт каждого административного сброса пароля.',
      'Гостевые рекорды хранятся в браузере. Рекорд партии, начатой после входа, может сохраниться в аккаунте вместе с датой его установки. Для трёх лучших результатов сайт показывает ники, баллы и флаги выбранных игроками стран. После входа прежние гостевые результаты остаются в браузере.',
      'После входа в аккаунт сайт сохраняет язык, слово, оценку и дату занятия, чтобы подбирать слова для повторения. История доступна в аккаунте и удаляется вместе с ним. Занятия без входа сохраняются в браузере.',
    ],
  },
};
