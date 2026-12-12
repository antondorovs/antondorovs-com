import { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { gameRoutes, getGameTitle } from '../../app/routes.js';
import { useSiteCopy } from '../../shared/i18n/LanguageProvider.jsx';
import { useAccount } from './AccountProvider.jsx';
import { accountRequest } from './accountApi.js';
import { accountDate, accountErrorText } from './accountCopy.js';
import { CountryField, EmailField, Field, formatPassword, NameField, NicknameField, PhoneField, phoneDigits } from './AccountFields.jsx';
import { CountryFlag, countryName } from './CountryFlag.jsx';
import { featuredRecordCategory } from './recordCategories.js';
import './AccountDialog.css';

const profileFields = ['nickname', 'country', 'name', 'email', 'phone'];

export function AccountDialog({ view, setView, copy, triggerRef }) {
  const { user, csrf } = useAccount();
  const dialog = useRef(null);
  const titleId = useId();
  const [passwordChanged, setPasswordChanged] = useState(false);
  const close = () => setView(null);
  const screen = user?.mustChangePassword ? 'password'
    : user ? (view === 'records' ? view : 'account') : (view === 'register' ? view : 'signIn');
  const title = { password: copy.changePassword, register: copy.registration }[screen] ?? copy[screen];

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
    <dialog ref={dialog} className="account-dialog ym-hide-content" data-clarity-mask="true"
      lang={copy.lang} dir={copy.direction} aria-labelledby={titleId}
      onCancel={(event) => { event.preventDefault(); close(); }}>
      <div className="account-dialog__heading">
        <h2 id={titleId} tabIndex={-1}>{title}</h2>
        <button type="button" className="account-dialog__close" aria-label={copy.close} onClick={close}>×</button>
      </div>
      {(screen === 'signIn' || screen === 'register') &&
        <AuthForm key={screen} screen={screen} setView={setView} copy={copy} />}
      {screen === 'account' && <Profile key={csrf} user={user} copy={copy} onDeleted={close} passwordChanged={passwordChanged}
        onPasswordChanged={() => setPasswordChanged(true)} />}
      {screen === 'password' && <PasswordForm key={csrf} copy={copy} forced onSuccess={() => {
        setPasswordChanged(true);
        setView('account');
      }} />}
      {screen === 'records' && <PersonalRecords key={csrf} copy={copy} csrf={csrf} />}
    </dialog>,
    document.body,
  );
}

function FormError({ copy, error }) {
  const { minimumPasswordLength } = useAccount();
  return error && <p className="account-error" role="alert">{accountErrorText(copy, error, minimumPasswordLength)}</p>;
}

function AuthForm({ screen, setView, copy }) {
  const { mutate, minimumPasswordLength } = useAccount();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [country, setCountry] = useState('');
  const registering = screen === 'register';
  const submit = async (event) => {
    event.preventDefault();
    if (pending) return;
    const values = Object.fromEntries(new FormData(event.currentTarget));
    setPending(true);
    setError('');
    try {
      const { user } = await mutate(registering ? 'register' : 'login', values);
      setView(user.mustChangePassword ? 'password' : null);
    } catch (problem) {
      setError(problem.message);
    } finally {
      setPending(false);
    }
  };
  return (
    <>
      <form className="account-form ym-disable-submit" onSubmit={submit} aria-busy={pending}>
        {registering
          ? <NicknameField copy={copy} data-initial-focus />
          : <Field name="identifier" label={copy.nickname} autoComplete="username" dir="auto" required data-initial-focus />}
        <Field name="password" label={copy.password} type="password" required
          autoComplete={registering ? 'new-password' : 'current-password'}
          format={registering ? formatPassword : undefined}
          hint={registering ? copy.passwordHint(minimumPasswordLength) : undefined} />
        {registering && <>
          <Field name="confirmation" label={copy.confirmation} type="password" required autoComplete="new-password" format={formatPassword} />
          <NameField copy={copy} />
          <CountryField value={country} onChange={setCountry} copy={copy} />
          <EmailField copy={copy} />
          <PhoneField copy={copy} country={country} />
        </>}
        <FormError copy={copy} error={error} />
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
                <dd>{field === 'country' && user.country
                  ? <span className="account-country-value"><CountryFlag code={user.country} locale={copy.lang} decorative />
                    {countryName(user.country, copy.lang)}</span>
                  : user[field] ?? '—'}</dd>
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
        {['createdAt', 'lastLoginAt'].map((field) => (
          <div key={field}>
            <dt>{copy[field]}</dt>
            <dd><time dateTime={user[field]}>{accountDate(copy, user[field])}</time></dd>
          </div>
        ))}
      </dl>
    </>
  );
}

function ProfileEditor({ user, copy, onDone }) {
  const { mutate } = useAccount();
  const current = Object.fromEntries(profileFields.map((field) => [field, field === 'phone' ? phoneDigits(user.phone) : user[field] ?? '']));
  const [draft, setDraft] = useState(current);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const input = useRef(null);
  useEffect(() => { input.current?.focus(); }, []);
  const changed = profileFields.filter((field) => draft[field] !== current[field]);
  const needsPassword = changed.some((field) => ['nickname', 'email', 'phone'].includes(field));
  const update = (field, value) => setDraft((previous) => ({ ...previous, [field]: value }));
  const fieldProps = (field) => ({ value: draft[field], onChange: (event) => update(field, event.target.value) });
  const submit = async (event) => {
    event.preventDefault();
    if (pending) return;
    if (!changed.length) {
      onDone();
      return;
    }
    const currentPassword = new FormData(event.currentTarget).get('currentPassword') ?? '';
    const changes = Object.fromEntries(changed.map((field) => [field, draft[field]]));
    setPending(true);
    setError('');
    try {
      await mutate('profile', { changes, currentPassword });
      onDone();
    } catch (problem) {
      setError(problem.message);
    } finally {
      setPending(false);
    }
  };

  return (
    <form className="account-form ym-disable-submit" onSubmit={submit} aria-busy={pending} onKeyDown={(event) => {
      if (event.key !== 'Escape') return;
      event.stopPropagation();
      event.preventDefault();
      if (!pending) onDone();
    }}>
      <fieldset disabled={pending}>
        <NicknameField ref={input} copy={copy} {...fieldProps('nickname')} />
        <CountryField copy={copy} value={draft.country} onChange={(value) => update('country', value)} />
        <NameField copy={copy} {...fieldProps('name')} />
        <EmailField copy={copy} {...fieldProps('email')} />
        <PhoneField copy={copy} country={draft.country} value={draft.phone} onValueChange={(value) => update('phone', value)} />
        {needsPassword && <Field name="currentPassword" label={copy.currentPassword}
          type="password" required autoComplete="current-password" />}
      </fieldset>
      <FormError copy={copy} error={error} />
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
  const [error, setError] = useState('');
  const password = useRef(null);
  const action = useRef(null);
  useEffect(() => { if (confirming) password.current?.focus(); }, [confirming]);
  const cancel = () => {
    setConfirming(false);
    setError('');
    requestAnimationFrame(() => action.current?.focus());
  };
  const submit = async (event) => {
    event.preventDefault();
    if (pending) return;
    const currentPassword = new FormData(event.currentTarget).get('currentPassword');
    setPending(true);
    setError('');
    try {
      await mutate('deleteAccount', { currentPassword, confirm: true });
      onDeleted();
    } catch (problem) {
      setError(problem.message);
    } finally {
      setPending(false);
    }
  };
  return confirming ? (
    <form className="account-form account-delete ym-disable-submit" onSubmit={submit} aria-busy={pending}>
      <p>{copy.deleteWarning}</p>
      <Field ref={password} name="currentPassword" label={copy.currentPassword}
        type="password" required autoComplete="current-password" readOnly={pending} />
      <FormError copy={copy} error={error} />
      <div className="account-form__actions">
        <button className="account-delete__button" type="submit" disabled={pending}>{pending ? copy.loading : copy.deleteAccount}</button>
        <button type="button" disabled={pending} onClick={cancel}>{copy.cancel}</button>
      </div>
    </form>
  ) : <button ref={action} className="account-delete__button account-delete" type="button"
    onClick={() => setConfirming(true)}>{copy.deleteAccount}</button>;
}

function PasswordForm({ copy, forced = false, onSuccess }) {
  const { mutate, user, minimumPasswordLength } = useAccount();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const submit = async (event) => {
    event.preventDefault();
    if (pending) return;
    const form = event.currentTarget;
    const { currentPassword, password, confirmation } = Object.fromEntries(new FormData(form));
    setPending(true);
    setError('');
    try {
      await mutate('password', { currentPassword, password, confirmation });
      form.reset();
      onSuccess?.();
    } catch (problem) {
      setError(problem.message);
    } finally {
      setPending(false);
    }
  };
  return (
    <form className="account-form ym-disable-submit" onSubmit={submit} aria-busy={pending}>
      {forced && <p>{copy.passwordRequired}</p>}
      <input type="hidden" name="username" autoComplete="username" value={user.nickname} />
      <Field name="currentPassword" label={copy.currentPassword} type="password" required autoComplete="current-password" data-initial-focus={forced || undefined} />
      <Field name="password" label={copy.newPassword} type="password" required autoComplete="new-password" format={formatPassword}
        hint={copy.passwordHint(minimumPasswordLength)} />
      <Field name="confirmation" label={copy.repeatNewPassword} type="password" required autoComplete="new-password" format={formatPassword} />
      <FormError copy={copy} error={error} />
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
      const record = records[game.key]?.[featuredRecordCategory[game.key]];
      return <li key={game.key}>
        <h3>{getGameTitle(game, siteCopy)}</h3>
        <p>{record ? <><strong>{record.score}</strong> <time dateTime={record.achievedAt}>{accountDate(copy, record.achievedAt)}</time></> : copy.noRecord}</p>
      </li>;
    })}
  </ul>;
}
