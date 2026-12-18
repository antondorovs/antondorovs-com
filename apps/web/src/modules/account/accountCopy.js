import { loadInterfaceCopy } from '../../shared/i18n/loadInterfaceCopy.js';

const en = {
  lang: 'en', direction: 'ltr', signIn: 'Sign in', register: 'Sign up', registration: 'Registration',
  account: 'Profile', records: 'My records', menuRecords: 'Records', signOut: 'Sign out', password: 'Password',
  confirmation: 'Repeat password', currentPassword: 'Current password', newPassword: 'New password',
  repeatNewPassword: 'Repeat new password', name: 'Name', nickname: 'Nickname', country: 'Country', email: 'Email', phone: 'Phone',
  nicknamePlaceholder: 'Nickname', namePlaceholder: 'First name', phoneSearch: 'Country or calling code', chooseCountry: 'Choose a country',
  noCountry: 'No country selected', showPassword: 'Show password', hidePassword: 'Hide password',
  clearSearch: 'Clear search', forgotPassword: 'Forgot your password?', passwordRecovery: 'Email the administrator at',
  registered: 'Registered', lessThanMonth: 'Less than a month ago', ago: '{duration} ago',
  noAccount: 'No account?', alreadyAccount: 'Already have an account?',
  edit: 'Edit', save: 'Save', cancel: 'Cancel', close: 'Close',
  createdAt: 'Registration date', lastLoginAt: 'Last sign-in', changePassword: 'Change password',
  passwordChanged: 'Password changed.', passwordRequired: 'Set your own password to use your account.',
  deleteAccount: 'Delete account', deleteWarning: 'This permanently deletes your profile and records.',
  loading: 'Loading…', retry: 'Try again', noRecord: 'No record yet',
  roundSaving: 'Saving result…', roundSaved: 'Result saved.', roundFailed: 'Could not save the result.',
  roundUnavailable: 'This round is no longer eligible for server saving.',
  roundGuest: 'This round uses a local guest record.',
  errors: {
    requiredField: 'Fill in this field.',
    unavailable: 'The server is unavailable. Please try again.',
    httpsRequired: 'A secure HTTPS connection is required.',
    invalidOrigin: 'The request could not be verified. Reload the page and try again.',
    invalidRequest: 'The request could not be processed.',
    invalidName: 'Enter a name up to 100 characters long.',
    invalidNickname: 'Start with a Latin letter or digit. Use up to 24 Latin letters, digits, underscores or hyphens.',
    invalidCountry: 'Choose a country from the list.',
    invalidEmail: 'Enter a valid email address.',
    invalidPhone: 'Enter a valid phone number with country code.',
    invalidPassword: (minimum) => `Use ${minimum}–1024 Latin letters, digits or symbols, without spaces.`,
    passwordMismatch: 'The passwords do not match.',
    passwordReused: 'Choose a different new password.',
    invalidIdentifier: 'Check your login details.',
    accountNotFound: 'Account not found.',
    invalidLogin: 'Incorrect password.',
    invalidCurrentPassword: 'The current password is incorrect.',
    nicknameTaken: 'This nickname is already in use.',
    emailTaken: 'This email is already in use.',
    phoneTaken: 'This phone number is already in use.',
    rateLimited: 'Too many requests. Try again later.',
    signedOut: 'Your session has ended. Sign in again.',
    sessionChanged: 'Your session changed. Open the account menu again.',
    passwordRequired: 'Change your temporary password first.',
    busy: 'Wait for the current request to finish.',
    invalidCategory: 'This game category is unavailable.',
    invalidScore: 'The score is outside the allowed range.',
  },
};

const ru = {
  lang: 'ru', direction: 'ltr', signIn: 'Войти', register: 'Зарегистрироваться', registration: 'Регистрация',
  account: 'Профиль', records: 'Мои рекорды', menuRecords: 'Рекорды', signOut: 'Выйти', password: 'Пароль',
  confirmation: 'Повтор пароля', currentPassword: 'Текущий пароль', newPassword: 'Новый пароль',
  repeatNewPassword: 'Повтор нового пароля', name: 'Имя', nickname: 'Ник', country: 'Страна', email: 'Почта', phone: 'Телефон',
  nicknamePlaceholder: en.nicknamePlaceholder, namePlaceholder: 'Имя', phoneSearch: 'Страна или телефонный код', chooseCountry: 'Выберите страну',
  noCountry: 'Страна не выбрана', showPassword: 'Показать пароль', hidePassword: 'Скрыть пароль',
  clearSearch: 'Очистить поиск', forgotPassword: 'Забыли пароль?', passwordRecovery: 'Напишите администратору на почту',
  registered: 'Зарегистрирован', lessThanMonth: 'Меньше месяца назад', ago: '{duration} назад',
  noAccount: 'Нет аккаунта?', alreadyAccount: 'Уже есть аккаунт?',
  edit: 'Редактировать', save: 'Сохранить', cancel: 'Отменить', close: 'Закрыть',
  createdAt: 'Дата регистрации', lastLoginAt: 'Последний вход', changePassword: 'Изменить пароль',
  passwordChanged: 'Пароль изменён.', passwordRequired: 'Установите свой пароль для доступа к аккаунту.',
  deleteAccount: 'Удалить аккаунт', deleteWarning: 'Профиль и рекорды будут удалены навсегда.',
  loading: 'Загрузка…', retry: 'Повторить', noRecord: 'Рекорда пока нет',
  roundSaving: 'Сохраняем результат…', roundSaved: 'Результат сохранён.', roundFailed: 'Не удалось сохранить результат.',
  roundUnavailable: 'Эту партию уже нельзя сохранить на сервере.',
  roundGuest: 'Рекорд этой партии хранится в браузере.',
  errors: {
    requiredField: 'Заполните это поле.',
    unavailable: 'Сервер недоступен. Попробуйте ещё раз.',
    httpsRequired: 'Требуется защищённое HTTPS-соединение.',
    invalidOrigin: 'Не удалось проверить запрос. Обновите страницу и попробуйте ещё раз.',
    invalidRequest: 'Не удалось обработать запрос.',
    invalidName: 'Введите имя длиной до 100 символов.',
    invalidNickname: 'Начните ник с латинской буквы или цифры. Допустимы до 24 букв, цифр, подчёркиваний и дефисов.',
    invalidCountry: 'Выберите страну из списка.',
    invalidEmail: 'Введите корректный адрес почты.',
    invalidPhone: 'Введите корректный номер телефона с кодом страны.',
    invalidPassword: (minimum) => `Введите от ${minimum} до 1024 латинских букв, цифр или знаков без пробелов.`,
    passwordMismatch: 'Пароли не совпадают.',
    passwordReused: 'Выберите другой новый пароль.',
    invalidIdentifier: 'Проверьте данные для входа.',
    accountNotFound: 'Аккаунт не найден.',
    invalidLogin: 'Неверный пароль.',
    invalidCurrentPassword: 'Текущий пароль неверен.',
    nicknameTaken: 'Этот ник уже занят.',
    emailTaken: 'Эта почта уже используется.',
    phoneTaken: 'Этот телефон уже используется.',
    rateLimited: 'Слишком много запросов. Подождите.',
    signedOut: 'Сессия завершилась. Войдите снова.',
    sessionChanged: 'Сессия изменилась. Откройте меню аккаунта снова.',
    passwordRequired: 'Сначала измените временный пароль.',
    busy: 'Дождитесь завершения текущего запроса.',
    invalidCategory: 'Эта категория игры недоступна.',
    invalidScore: 'Результат вне допустимого диапазона.',
  },
};

export async function loadAccountCopy(language, { htmlLang, direction }) {
  if (language === 'ru' || language === 'en') return language === 'ru' ? ru : en;
  const [{ translations, accountDetails }, { account }] = await Promise.all([
    import('./accountTranslations.js'),
    loadInterfaceCopy(language),
  ]);
  const localized = translations[language];
  if (!localized) throw new Error(`Missing account translation: ${language}`);
  const { unavailable, invalidInput, invalidCredentials, taken, passwordMismatch, ...labels } = localized;
  const { accountNotFound, wrongPassword, ...details } = accountDetails[language];
  const fieldErrors = Object.fromEntries(['name', 'nickname', 'country', 'email', 'phone'].map((field) =>
    [`invalid${field[0].toUpperCase()}${field.slice(1)}`, `${labels[field]} · ${invalidInput}`]));
  const duplicateErrors = Object.fromEntries(['nickname', 'email', 'phone'].map((field) =>
    [`${field}Taken`, `${labels[field]} · ${taken}`]));
  return {
    ...en,
    ...labels,
    ...details,
    ...account,
    lang: htmlLang,
    direction,
    repeatNewPassword: labels.confirmation,
    errors: {
      ...account.errors,
      unavailable, requiredField: invalidInput, invalidRequest: invalidInput, invalidIdentifier: invalidInput, accountNotFound,
      invalidLogin: wrongPassword, invalidCurrentPassword: invalidCredentials,
      ...fieldErrors, ...duplicateErrors, passwordMismatch,
      passwordRequired: labels.passwordRequired,
      invalidPassword: (minimum) => `${invalidInput} · ${minimum}–1024 · A–Z, a–z, 0–9, !–~`,
    },
  };
}

export const accountErrorText = (copy, error, minimum = 1) => error === 'invalidPassword'
  ? copy.errors.invalidPassword(minimum)
  : copy.errors[error] ?? copy.errors.unavailable;
export const accountDate = (copy, value, timeZone) => new Intl.DateTimeFormat(copy.lang, {
  dateStyle: 'medium', timeStyle: 'short', timeZone,
}).format(new Date(value));

export function profileDate({ lang }, value) {
  const stamp = new Date(value);
  const options = { timeZone: 'UTC', calendar: 'gregory' };
  const month = new Intl.DateTimeFormat(lang, { ...options, month: 'long' }).format(stamp);
  const number = new Intl.NumberFormat(lang, { useGrouping: false });
  const time = new Intl.DateTimeFormat(lang, {
    ...options, hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).format(stamp);
  return `${month} ${number.format(stamp.getUTCDate())}, ${number.format(stamp.getUTCFullYear())}, ${time}`;
}

export function accountAge(copy, value, today = new Date()) {
  const created = new Date(value);
  let months = (today.getUTCFullYear() - created.getUTCFullYear()) * 12 + today.getUTCMonth() - created.getUTCMonth();
  const lastDay = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() + 1, 0)).getUTCDate();
  const anniversary = new Date(created);
  anniversary.setUTCFullYear(today.getUTCFullYear(), today.getUTCMonth(), Math.min(lastDay, created.getUTCDate()));
  if (anniversary > today) months--;
  if (months < 1) return copy.lessThanMonth;

  const years = Math.floor(months / 12);
  const remainder = months % 12;
  const relative = new Intl.RelativeTimeFormat(copy.lang);
  if (!years) return relative.format(-months, 'month');
  if (!remainder) return relative.format(-years, 'year');

  const duration = typeof Intl.DurationFormat === 'function'
    ? new Intl.DurationFormat(copy.lang, { style: 'long' }).format({ years, months: remainder })
    : new Intl.ListFormat(copy.lang).format([
      new Intl.NumberFormat(copy.lang, { style: 'unit', unit: 'year', unitDisplay: 'long' }).format(years),
      new Intl.NumberFormat(copy.lang, { style: 'unit', unit: 'month', unitDisplay: 'long' }).format(remainder),
    ]);
  return copy.ago.replace('{duration}', duration);
}
