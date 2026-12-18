import { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { DialogCloseButton } from '../../shared/ui/DialogCloseButton.jsx';
import { gameRoutes, getGameTitle } from '../../app/routes.js';
import { useSiteCopy } from '../../shared/i18n/LanguageProvider.jsx';
import { contactEmail } from '../contact/contactDetails.js';
import { useAccount } from './AccountProvider.jsx';
import { LanguageSettings } from './LanguageSettings.jsx';
import { accountRequest } from './accountApi.js';
import { accountAge, accountDate, accountErrorText, profileDate } from './accountCopy.js';
import { CountryField, CountryGlobe, EmailField, Field, NameField, NicknameField, PasswordFields, PhoneField } from './AccountFields.jsx';
import { formatPhone, phoneDigits, validPhone } from './countryData.js';
import { CountryFlag, countryName } from './CountryFlag.jsx';
import { featuredRecordCategory, lifeFieldSizes } from './recordCategories.js';
import './AccountDialog.css';

const profileFields = ['name', 'nickname', 'country', 'phone', 'email'];
const inputErrors = {
  nickname: 'invalidNickname',
  identifier: 'invalidIdentifier',
  password: 'invalidPassword',
  confirmation: 'passwordMismatch',
  currentPassword: 'invalidCurrentPassword',
  name: 'invalidName',
  email: 'invalidEmail',
  phone: 'invalidPhone',
};
const errorFields = {
  ...Object.fromEntries(Object.entries(inputErrors).map(([field, error]) => [error, field])),
  invalidCountry: 'country',
  nicknameTaken: 'nickname',
  emailTaken: 'email',
  phoneTaken: 'phone',
  accountNotFound: 'identifier',
  invalidLogin: 'password',
  passwordReused: 'password',
};

export function AccountDialog({ view, setView, copy, triggerRef, initialCourse }) {
  const { user, csrf } = useAccount();
  const { trainer } = useSiteCopy().interface;
  const dialog = useRef(null);
  const titleId = useId();
  const [passwordChanged, setPasswordChanged] = useState(false);
  const close = () => setView(null);
  const screen = user?.mustChangePassword ? 'password' : view === 'languages' ? 'languages'
    : user ? (view === 'records' ? view : 'account') : (view === 'register' ? view : 'signIn');
  const title = { password: copy.changePassword, register: copy.registration, languages: trainer.nav }[screen] ?? copy[screen];

  useEffect(() => {
    const element = dialog.current;
    const trigger = triggerRef.current;
    element.showModal();
    return () => {
      element.close();
      trigger?.focus({ preventScroll: true });
    };
  }, [triggerRef]);

  useEffect(() => {
    const element = dialog.current;
    (element.querySelector('[data-initial-focus]') ?? element.querySelector('h2')).focus();
  }, [screen, csrf]);

  return createPortal(
    <dialog ref={dialog} className="account-dialog site-scrollbar ym-hide-content" data-clarity-mask="true"
      lang={copy.lang} dir={copy.direction} aria-labelledby={titleId}
      onCancel={(event) => { event.preventDefault(); close(); }}>
      <div className="account-dialog__heading">
        <h2 id={titleId} tabIndex={-1}>{title}</h2>
        <DialogCloseButton label={copy.close} onClose={close} />
      </div>
      {(screen === 'signIn' || screen === 'register') &&
        <AuthForm key={screen} screen={screen} setView={setView} copy={copy} />}
      {screen === 'account' && <Profile key={csrf} user={user} copy={copy} onDeleted={close} passwordChanged={passwordChanged}
        onPasswordChanged={() => setPasswordChanged(true)} />}
      {screen === 'password' && <PasswordForm key={csrf} copy={copy} forced onSuccess={() => {
        setPasswordChanged(true);
        setView('account');
      }} />}
      {screen === 'languages' && <LanguageSettings key={csrf} copy={copy} onDone={close} initialCourse={initialCourse} />}
      {screen === 'records' && <PersonalRecords key={csrf} copy={copy} csrf={csrf} />}
    </dialog>,
    document.body,
  );
}

function FormError({ copy, error }) {
  const { minimumPasswordLength } = useAccount();
  return error && <p className="account-error" role="alert">{accountErrorText(copy, error, minimumPasswordLength)}</p>;
}

function inputError(input) {
  if (!input?.willValidate || !inputErrors[input.name]) return '';
  if (input.validity.valueMissing || (input.name === 'identifier' && !input.value.trim())) return 'requiredField';
  if (input.name === 'phone') {
    const digits = phoneDigits(input.value);
    if (digits !== input.dataset.originalPhone && !validPhone(digits)) return 'invalidPhone';
  }
  return input.validity.valid ? '' : inputErrors[input.name];
}

function passwordMatchError({ password, confirmation }) {
  return password?.value && confirmation?.value && password.value !== confirmation.value ? 'passwordMismatch' : '';
}

function useFormErrors(copy) {
  const { minimumPasswordLength } = useAccount();
  const [fields, setFields] = useState({});
  const [error, setError] = useState('');
  const validate = (form) => {
    setError('');
    const errors = {};
    for (const input of form.elements) {
      const issue = inputError(input);
      if (issue) errors[input.name] = issue;
    }
    if (!errors.password && !errors.confirmation) {
      const mismatch = passwordMatchError(form.elements);
      if (mismatch) errors.confirmation = mismatch;
    }
    setFields(errors);
    const first = Object.keys(errors)[0];
    if (first) form.elements.namedItem(first)?.focus();
    return !first;
  };
  const change = ({ target, currentTarget }) => {
    const { name } = target;
    if (!inputErrors[name]) return;
    const issue = inputError(target);
    const mismatch = passwordMatchError(currentTarget.elements);
    setError('');
    setFields((previous) => {
      if (name === 'password' && previous.confirmation === 'passwordMismatch') {
        return { ...previous, password: issue, confirmation: mismatch };
      }
      if (!previous[name]) return previous;
      return { ...previous, [name]: name === 'confirmation' ? issue || mismatch : issue };
    });
  };
  const blur = ({ target }) => {
    if (target.name !== 'email' && target.name !== 'phone') return;
    const issue = inputError(target);
    if (issue || fields[target.name]) setFields((previous) => ({ ...previous, [target.name]: issue }));
  };
  const fail = (code) => {
    const field = errorFields[code];
    if (field) setFields({ [field]: code });
    else setError(code);
  };
  const fieldError = (field) => {
    const code = fields[field];
    if (!code) return;
    return { code, message: accountErrorText(copy, code, minimumPasswordLength) };
  };
  return { fields, error, validate, change, blur, fail, fieldError, minimumPasswordLength,
    clear: () => { setFields({}); setError(''); },
    clearField: (field) => setFields((previous) => ({ ...previous, [field]: '' })) };
}

// Size each slot using its translated messages, including wraps on narrow screens.
function SignInFeedback({ samples, children }) {
  return (
    <div className="account-sign-in-feedback">
      {samples.map(text => <span key={text} aria-hidden="true">{text}</span>)}
      {children}
    </div>
  );
}

function PasswordFeedback({ copy, validation, children }) {
  const recoveryId = useId();
  const wrongPassword = validation.fields.password === 'invalidLogin';
  return (
    <SignInFeedback samples={[copy.errors.unavailable, copy.errors.rateLimited]}>
      <div className="account-password-feedback" aria-hidden={!wrongPassword}>
        {wrongPassword ? children : <span>{copy.errors.invalidLogin}</span>}
        <button type="button" popoverTarget={recoveryId}>
          {copy.forgotPassword}
        </button>
      </div>
      {!wrongPassword && children}
      <FormError copy={copy} error={validation.error} />
      <div popover="auto" id={recoveryId} className="account-recovery">
        {copy.passwordRecovery}
        <a href={`mailto:${contactEmail}`} dir="ltr">{contactEmail}</a>
      </div>
    </SignInFeedback>
  );
}

function AuthForm({ screen, setView, copy }) {
  const { mutate } = useAccount();
  const [pending, setPending] = useState(false);
  const [country, setCountry] = useState('');
  const validation = useFormErrors(copy);
  const registering = screen === 'register';
  const submit = async (event) => {
    event.preventDefault();
    if (pending || !validation.validate(event.currentTarget)) return;
    const values = Object.fromEntries(new FormData(event.currentTarget));
    if (registering) values.phone = phoneDigits(values.phone);
    setPending(true);
    try {
      const { user } = await mutate(registering ? 'register' : 'login', values);
      setView(user.mustChangePassword ? 'password' : null);
    } catch (problem) {
      validation.fail(problem.message);
    } finally {
      setPending(false);
    }
  };
  return (
    <>
      <form className="account-form ym-disable-submit" data-screen={screen} noValidate onSubmit={submit} aria-busy={pending}
        onChange={validation.change} onBlur={validation.blur}>
        {registering
          ? <NameField copy={copy} error={validation.fieldError('name')} data-initial-focus />
          : <Field name="identifier" label={[copy.nickname, copy.email, copy.phone].join(' / ')}
            autoComplete="username" dir="auto" required spellCheck={false} autoCapitalize="none"
            error={validation.fieldError('identifier')} data-initial-focus
            renderFeedback={message => (
              <SignInFeedback samples={[copy.errors.invalidIdentifier, copy.errors.accountNotFound]}>
                {message}
              </SignInFeedback>
            )} />}
        {registering && <>
          <NicknameField copy={copy} error={validation.fieldError('nickname')} />
          <CountryField value={country} onChange={(value) => { setCountry(value); validation.clearField('country'); }}
            copy={copy} error={validation.fieldError('country')} />
          <PhoneField copy={copy} country={country} error={validation.fieldError('phone')}
            onReset={() => validation.clearField('phone')} />
          <EmailField copy={copy} error={validation.fieldError('email')} />
        </>}
        <PasswordFields copy={copy} newPassword={registering} minimum={registering ? validation.minimumPasswordLength : undefined}
          password={{ name: 'password', label: copy.password, error: validation.fieldError('password'),
            renderFeedback: registering ? undefined : message => (
              <PasswordFeedback copy={copy} validation={validation}>{message}</PasswordFeedback>
            ) }}
          confirmation={registering ? { name: 'confirmation', label: copy.confirmation,
            error: validation.fieldError('confirmation'),
            renderFeedback: message => (
              <div className="account-submit-notice">
                {message}
                <FormError copy={copy} error={validation.error} />
              </div>
            ) } : undefined} />
        <button type="submit" disabled={pending}>{pending ? copy.loading : copy[screen]}</button>
      </form>
      <div className="account-dialog__switch">
        <p>{registering ? copy.alreadyAccount : copy.noAccount}</p>
        <button type="button" disabled={pending} onClick={() => setView(registering ? 'signIn' : 'register')}>
          {registering ? copy.signIn : copy.register}
        </button>
      </div>
    </>
  );
}

function ProfileValue({ field, user, copy }) {
  if (field === 'country') {
    if (!user.country) return <span role="img" aria-label={copy.noCountry}><CountryGlobe /></span>;
    return (
      <span className="account-country-value">
        <CountryFlag code={user.country} locale={copy.lang} decorative />
        {countryName(user.country, copy.lang)}
      </span>
    );
  }
  if (field === 'phone' && user.phone) {
    const { text, region } = formatPhone(phoneDigits(user.phone), user.country);
    return (
      <span className="account-country-value">
        {region && <CountryFlag code={region} locale={copy.lang} />}
        <bdi dir="ltr">+{text}</bdi>
      </span>
    );
  }
  return user[field] || '—';
}

function ProfileTime({ copy, value }) {
  if (!value) return '—';
  return <time dateTime={value}>{profileDate(copy, value)} <bdi>(UTC)</bdi></time>;
}

function Profile({ user, copy, onDeleted, passwordChanged, onPasswordChanged }) {
  const [editing, setEditing] = useState(false);
  const editButton = useRef(null);
  const restoreEditFocus = useRef(false);
  useEffect(() => {
    if (!editing && restoreEditFocus.current) {
      editButton.current?.focus();
      restoreEditFocus.current = false;
    }
  }, [editing]);
  return (
    <>
      {editing ? <ProfileEditor user={user} copy={copy} onDone={() => setEditing(false)} /> : (
        <>
          <dl className="account-profile">
            {profileFields.map((field) => (
              <div key={field}>
                <dt>{copy[field]}</dt>
                <dd><ProfileValue field={field} user={user} copy={copy} /></dd>
              </div>
            ))}
          </dl>
          <div className="account-form__actions">
            <button type="button" ref={editButton} onClick={() => {
              restoreEditFocus.current = true;
              setEditing(true);
            }}>{copy.edit}</button>
          </div>
        </>
      )}
      <details className="account-profile__password">
        <summary>{copy.changePassword}</summary>
        <PasswordForm copy={copy} onSuccess={onPasswordChanged} />
      </details>
      {passwordChanged && <p role="status">{copy.passwordChanged}</p>}
      <DeleteAccount copy={copy} onDeleted={onDeleted} />
      <dl className="account-profile__dates">
        <div>
          <dt>{copy.registered}:</dt>{' '}
          <dd>{accountAge(copy, user.createdAt)}<br /><ProfileTime copy={copy} value={user.createdAt} /></dd>
        </div>
        <div>
          <dt>{copy.lastLoginAt}:</dt>{' '}
          <dd><ProfileTime copy={copy} value={user.lastLoginAt} /></dd>
        </div>
      </dl>
    </>
  );
}

function ProfileEditor({ user, copy, onDone }) {
  const { mutate } = useAccount();
  const current = Object.fromEntries(profileFields.map((field) => [field, field === 'phone' ? phoneDigits(user.phone) : user[field] ?? '']));
  const [draft, setDraft] = useState(current);
  const [pending, setPending] = useState(false);
  const validation = useFormErrors(copy);
  const input = useRef(null);
  useEffect(() => { input.current?.focus(); }, []);
  const changed = profileFields.filter((field) => draft[field] !== current[field]);
  const update = (field, value) => setDraft((previous) => ({ ...previous, [field]: value }));
  const fieldProps = (field) => ({ value: draft[field], error: validation.fieldError(field),
    onChange: (event) => update(field, event.target.value) });
  const submit = async (event) => {
    event.preventDefault();
    if (pending || !validation.validate(event.currentTarget)) return;
    if (!changed.length) {
      onDone();
      return;
    }
    const changes = Object.fromEntries(changed.map((field) => [field, draft[field]]));
    setPending(true);
    try {
      await mutate('profile', { changes });
      onDone();
    } catch (problem) {
      validation.fail(problem.message);
    } finally {
      setPending(false);
    }
  };

  return (
    <form className="account-form ym-disable-submit" noValidate onSubmit={submit} aria-busy={pending}
      onChange={validation.change} onBlur={validation.blur} onKeyDown={(event) => {
      if (event.key !== 'Escape' || event.target.closest('[popover]:popover-open')) return;
      event.stopPropagation();
      event.preventDefault();
      if (!pending) onDone();
    }}>
      <fieldset disabled={pending}>
        <NameField ref={input} copy={copy} {...fieldProps('name')} />
        <NicknameField copy={copy} {...fieldProps('nickname')} />
        <CountryField copy={copy} value={draft.country} error={validation.fieldError('country')}
          onChange={(value) => { update('country', value); validation.clearField('country'); }} />
        <PhoneField copy={copy} country={draft.country} value={draft.phone} original={current.phone} error={validation.fieldError('phone')}
          onValueChange={(value) => update('phone', value)} onReset={() => validation.clearField('phone')} />
        <EmailField copy={copy} {...fieldProps('email')} />
      </fieldset>
      <FormError copy={copy} error={validation.error} />
      <div className="account-form__actions">
        <button type="submit" disabled={pending}>{pending ? copy.loading : copy.save}</button>
        <button type="button" disabled={pending} onClick={onDone}>{copy.cancel}</button>
      </div>
    </form>
  );
}

function DeleteAccount({ copy, onDeleted }) {
  const { mutate } = useAccount();
  const [confirming, setConfirming] = useState(false);
  const [pending, setPending] = useState(false);
  const validation = useFormErrors(copy);
  const password = useRef(null);
  const action = useRef(null);
  useEffect(() => { if (confirming) password.current?.focus(); }, [confirming]);
  const cancel = () => {
    setConfirming(false);
    validation.clear();
    requestAnimationFrame(() => action.current?.focus());
  };
  const submit = async (event) => {
    event.preventDefault();
    if (pending || !validation.validate(event.currentTarget)) return;
    const currentPassword = new FormData(event.currentTarget).get('currentPassword');
    setPending(true);
    try {
      await mutate('deleteAccount', { currentPassword, confirm: true });
      onDeleted();
    } catch (problem) {
      validation.fail(problem.message);
    } finally {
      setPending(false);
    }
  };
  return confirming ? (
    <form className="account-form account-delete ym-disable-submit" noValidate onSubmit={submit}
      onChange={validation.change} aria-busy={pending}>
      <p>{copy.deleteWarning}</p>
      <PasswordFields copy={copy} password={{ ref: password, name: 'currentPassword', label: copy.currentPassword,
        readOnly: pending, error: validation.fieldError('currentPassword') }} />
      <FormError copy={copy} error={validation.error} />
      <div className="account-form__actions">
        <button type="submit" disabled={pending}>{pending ? copy.loading : copy.deleteAccount}</button>
        <button type="button" disabled={pending} onClick={cancel}>{copy.cancel}</button>
      </div>
    </form>
  ) : <button ref={action} className="account-delete" type="button"
    onClick={() => setConfirming(true)}>{copy.deleteAccount}</button>;
}

function PasswordForm({ copy, forced = false, onSuccess }) {
  const { mutate, user } = useAccount();
  const [pending, setPending] = useState(false);
  const validation = useFormErrors(copy);
  const submit = async (event) => {
    event.preventDefault();
    if (pending || !validation.validate(event.currentTarget)) return;
    const form = event.currentTarget;
    const { password, confirmation } = Object.fromEntries(new FormData(form));
    setPending(true);
    try {
      await mutate('password', { password, confirmation });
      form.reset();
      onSuccess?.();
    } catch (problem) {
      validation.fail(problem.message);
    } finally {
      setPending(false);
    }
  };
  return (
    <form className="account-form ym-disable-submit" noValidate onSubmit={submit}
      onChange={validation.change} aria-busy={pending}>
      {forced && <p>{copy.passwordRequired}</p>}
      <input type="hidden" name="username" autoComplete="username" value={user.nickname} />
      <PasswordFields copy={copy} newPassword minimum={validation.minimumPasswordLength}
        password={{ name: 'password', label: copy.newPassword, 'data-initial-focus': forced || undefined,
          error: validation.fieldError('password') }}
        confirmation={{ name: 'confirmation', label: copy.repeatNewPassword,
          error: validation.fieldError('confirmation') }} />
      <FormError copy={copy} error={validation.error} />
      <button type="submit" disabled={pending}>{pending ? copy.loading : copy.changePassword}</button>
    </form>
  );
}

function PersonalRecords({ copy, csrf }) {
  const siteCopy = useSiteCopy();
  const [records, setRecords] = useState(null);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    accountRequest('records', { csrf, signal: controller.signal }).then((data) => {
      if (!controller.signal.aborted) setRecords(data.records);
    }).catch((problem) => {
      if (!controller.signal.aborted) setError(problem.message);
    });
    return () => controller.abort();
  }, [csrf, attempt]);
  if (error) return <div>
    <FormError copy={copy} error={error} />
    <button type="button" onClick={() => { setError(''); setAttempt((current) => current + 1); }}>{copy.retry}</button>
  </div>;
  if (!records) return <p role="status">{copy.loading}</p>;
  return <ul className="account-records">
    {gameRoutes.map((game) => {
      const isLife = game.key === 'game-of-life';
      const categories = isLife ? lifeFieldSizes.map((size) => `${size}x${size}`) : [featuredRecordCategory[game.key]];
      return <li key={game.key}>
        <h3>{getGameTitle(game, siteCopy)}</h3>
        {categories.map((category) => {
          const record = records[game.key]?.[category];
          return <p key={category}>
            {isLife && `${category.replace('x', '×')}: `}
            {record ? <><strong>{record.score}</strong> <time dateTime={record.achievedAt}>{accountDate(copy, record.achievedAt)}</time></> : copy.noRecord}
          </p>;
        })}
      </li>;
    })}
  </ul>;
}
