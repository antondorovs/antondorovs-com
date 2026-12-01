import { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { gameRoutes, getGameTitle } from '../../app/routes.js';
import { useSiteCopy } from '../../shared/i18n/LanguageProvider.jsx';
import { useAccount } from './AccountProvider.jsx';
import { accountRequest } from './accountApi.js';
import { accountDate, accountErrorText, categoryLabel } from './accountCopy.js';
import { recordCategories } from './recordCategories.js';
import './AccountDialog.css';

const nicknamePattern = '[A-Za-z][A-Za-z0-9_\\-]{2,23}';
const profileFields = ['name', 'nickname', 'email', 'phone'];
const inputTypes = { email: 'email', phone: 'tel' };
const autocomplete = { name: 'name', nickname: 'username', email: 'email', phone: 'tel' };

export function AccountDialog({ view, setView, copy, triggerRef }) {
  const { user, csrf } = useAccount();
  const dialog = useRef(null);
  const titleId = useId();
  const [passwordChanged, setPasswordChanged] = useState(false);
  const close = () => setView(null);
  const screen = user?.mustChangePassword ? 'password'
    : user ? (view === 'records' ? view : 'account') : (view === 'register' ? view : 'signIn');
  const title = screen === 'password' ? copy.changePassword : copy[screen];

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
      lang={copy.lang} dir="ltr" aria-labelledby={titleId}
      onCancel={(event) => { event.preventDefault(); close(); }}>
      <div className="account-dialog__heading">
        <h2 id={titleId} tabIndex={-1}>{title}</h2>
        <button type="button" aria-label={copy.close} onClick={close}>×</button>
      </div>
      {(screen === 'signIn' || screen === 'register') &&
        <AuthForm key={screen} screen={screen} setView={setView} copy={copy} />}
      {screen === 'account' && <Profile key={csrf} user={user} copy={copy} passwordChanged={passwordChanged}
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

function Field({ label, hint, ...props }) {
  const hintId = useId();
  return (
    <label className="account-field">
      {label}
      <input {...props} className="ym-disable-keys" aria-describedby={hint ? hintId : undefined} />
      {hint && <small id={hintId}>{hint}</small>}
    </label>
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
        {registering ? <>
          <Field name="name" label={`${copy.name} (${copy.optional})`} autoComplete="name" data-initial-focus />
          <Field name="nickname" label={copy.nickname} autoComplete="username" required pattern={nicknamePattern} hint={copy.nicknameHint} />
          <Field name="email" label={`${copy.email} (${copy.optional})`} type="email" autoComplete="email" />
          <Field name="phone" label={`${copy.phone} (${copy.optional})`} type="tel" autoComplete="tel" hint={copy.phoneHint} />
        </> : <Field name="identifier" label={copy.identifier} autoComplete="username" required data-initial-focus />}
        <Field name="password" label={copy.password} type="password" required
          autoComplete={registering ? 'new-password' : 'current-password'}
          hint={registering ? copy.passwordHint(minimumPasswordLength) : undefined} />
        {registering && <Field name="confirmation" label={copy.confirmation} type="password" required autoComplete="new-password" />}
        <FormError copy={copy} error={error} />
        <button type="submit" disabled={pending}>{pending ? copy.loading : copy[screen]}</button>
      </form>
      <button type="button" className="account-dialog__switch" disabled={pending} onClick={() => setView(registering ? 'signIn' : 'register')}>
        {registering ? copy.toSignIn : copy.toRegister}
      </button>
    </>
  );
}

function Profile({ user, copy, passwordChanged, onPasswordChanged }) {
  return (
    <>
      <dl className="account-profile">
        {profileFields.map((field) => <ProfileField key={field} field={field} value={user[field]} copy={copy} />)}
        {['createdAt', 'lastLoginAt'].map((field) => (
          <div key={field}>
            <dt>{copy[field]}</dt>
            <dd><time dateTime={user[field]}>{accountDate(copy, user[field])}</time></dd>
          </div>
        ))}
      </dl>
      <h3>{copy.changePassword}</h3>
      {passwordChanged && <p role="status">{copy.passwordChanged}</p>}
      <PasswordForm copy={copy} onSuccess={onPasswordChanged} />
    </>
  );
}

function ProfileField({ field, value, copy }) {
  const { mutate } = useAccount();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const input = useRef(null);
  const editButton = useRef(null);
  const returnFocus = useRef(false);

  useEffect(() => {
    if (editing) input.current?.focus();
    else if (returnFocus.current) {
      editButton.current?.focus();
      returnFocus.current = false;
    }
  }, [editing]);

  const edit = () => {
    returnFocus.current = true;
    setDraft(value ?? '');
    setError('');
    setEditing(true);
  };
  const cancel = () => {
    setDraft(value ?? '');
    setEditing(false);
  };
  const submit = async (event) => {
    event.preventDefault();
    if (pending) return;
    const { currentPassword } = Object.fromEntries(new FormData(event.currentTarget));
    setPending(true);
    setError('');
    try {
      await mutate('profile', { field, value: draft, currentPassword });
      setEditing(false);
    } catch (problem) {
      setError(problem.message);
    } finally {
      setPending(false);
    }
  };

  return (
    <div>
      <dt>{copy[field]}</dt>
      <dd>
        {editing ? (
          <form className="account-form ym-disable-submit" onSubmit={submit} aria-busy={pending} onKeyDown={(event) => {
            if (event.key !== 'Escape') return;
            event.stopPropagation();
            event.preventDefault();
            if (!pending) cancel();
          }}>
            <Field ref={input} name={field} label={copy[field]} type={inputTypes[field] ?? 'text'}
              required={field === 'nickname'} pattern={field === 'nickname' ? nicknamePattern : undefined}
              hint={{ nickname: copy.nicknameHint, phone: copy.phoneHint }[field]} autoComplete={autocomplete[field]}
              value={draft} readOnly={pending} onChange={(event) => setDraft(event.target.value)} />
            {field !== 'name' && <Field name="currentPassword" label={copy.currentPassword}
              type="password" required autoComplete="current-password" />}
            <FormError copy={copy} error={error} />
            <div className="account-form__actions">
              <button type="submit" aria-label={copy.save} title={copy.save} disabled={pending}>{pending ? '…' : '✓'}</button>
              <button type="button" aria-label={copy.cancel} title={copy.cancel} disabled={pending} onClick={cancel}>×</button>
              {field !== 'nickname' && <button type="button" disabled={pending} onClick={() => {
                setDraft('');
                input.current?.focus();
              }}>{copy.clear}</button>}
            </div>
          </form>
        ) : (
          <div className="account-profile__value">
            <span>{value ?? '—'}</span>
            <button ref={editButton} type="button" aria-label={`${copy.edit} · ${copy[field]}`} title={copy.edit} onClick={edit}>✎</button>
          </div>
        )}
      </dd>
    </div>
  );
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
      <Field name="password" label={copy.newPassword} type="password" required autoComplete="new-password"
        hint={copy.passwordHint(minimumPasswordLength)} />
      <Field name="confirmation" label={copy.repeatNewPassword} type="password" required autoComplete="new-password" />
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
    {gameRoutes.map((game) => (
      <li key={game.key}>
        <h3>{getGameTitle(game, siteCopy)}</h3>
        <dl>
          {recordCategories[game.key].map((category) => {
            const record = records[game.key]?.[category];
            return <div key={category}>
              <dt>{categoryLabel(copy, category)}</dt>
              <dd>{record ? <><strong>{record.score}</strong> <time dateTime={record.achievedAt}>{accountDate(copy, record.achievedAt)}</time></> : copy.noRecord}</dd>
            </div>;
          })}
        </dl>
      </li>
    ))}
  </ul>;
}
