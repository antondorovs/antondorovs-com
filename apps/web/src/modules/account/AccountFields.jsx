import { useId, useMemo, useRef, useState } from 'react';
import { countryCodes, phoneRegion } from './countryData.js';
import { CountryFlag, countryName } from './CountryFlag.jsx';

const nicknamePattern = '[A-Za-z][A-Za-z0-9_\\-]{0,23}';
const formatNickname = (value) => value.replace(/[^A-Za-z0-9_-]/g, '').replace(/^[^A-Za-z]+/, '');
const formatName = (value) => value.replace(/[^\p{L}\p{M}\p{Nd} .'’ʼ·-]/gu, '');
const formatPassword = (value) => value.replace(/[^!-~]/g, '');
export const phoneDigits = (value) => (value ?? '').replace(/[^0-9]/g, '').slice(0, 15);

function FieldError({ id, children }) {
  return children && <span id={id} className="account-error" role="alert">{children}</span>;
}

export function Field({ label, format, required, onChange, trailing, error, ...props }) {
  const id = useId();
  return (
    <div className="account-field">
      <label htmlFor={id}>{label}{required && <span aria-hidden="true"> *</span>}</label>
      <span className="account-field__control">
        <input {...props} id={id} required={required} className="ym-disable-keys"
          aria-invalid={error ? true : undefined} aria-describedby={error ? `${id}-error` : undefined}
          onChange={(event) => {
            if (format) event.target.value = format(event.target.value);
            onChange?.(event);
          }} />
        {trailing}
      </span>
      <FieldError id={`${id}-error`}>{error}</FieldError>
    </div>
  );
}

export function PasswordFields({ copy, password, confirmation, newPassword = false, minimum }) {
  const [visible, setVisible] = useState(false);
  const input = { type: visible ? 'text' : 'password', dir: 'ltr', spellCheck: false, required: true,
    autoCapitalize: 'none', autoComplete: newPassword ? 'new-password' : 'current-password',
    format: newPassword ? formatPassword : undefined, minLength: minimum, maxLength: newPassword ? 1024 : undefined,
    'data-password-field': '' };
  return <>
    <Field {...input} {...password} data-password-toggle="" trailing={
      <button type="button" className="account-password-toggle" aria-label={visible ? copy.hidePassword : copy.showPassword}
        onClick={() => setVisible((current) => !current)}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
          <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z" />
          <circle cx="12" cy="12" r="2.5" />
          {visible && <path d="m4 3 16 18" />}
        </svg>
      </button>
    } />
    {confirmation && <Field {...input} {...confirmation} minLength={undefined} />}
  </>;
}

export function NicknameField({ copy, ...props }) {
  return <Field name="nickname" label={copy.nickname} autoComplete="username" dir="ltr" required
    placeholder={copy.nicknamePlaceholder} pattern={nicknamePattern} maxLength={24} format={formatNickname} {...props} />;
}

export function NameField({ copy, ...props }) {
  return <Field name="name" label={copy.name} autoComplete="name" dir="auto"
    placeholder={copy.namePlaceholder} maxLength={100} format={formatName} {...props} />;
}

export function EmailField({ copy, ...props }) {
  return <Field name="email" label={copy.email} autoComplete="email" type="email" dir="ltr" spellCheck={false}
    placeholder="name@example.com" maxLength={254} pattern={'[^@\\s]+@[^@\\s]+\\.[^@\\s]+'}
    format={formatPassword} {...props} />;
}

export function CountryGlobe() {
  return <svg className="account-country-globe" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.6" aria-hidden="true">
    <circle cx="12" cy="12" r="9" />
    <ellipse cx="12" cy="12" rx="4" ry="9" />
    <path d="M3 12h18" />
  </svg>;
}

export function CountryField({ value, onChange, copy, error }) {
  const errorId = useId();
  const [search, setSearch] = useState('');
  const summary = useRef(null);
  const panel = useRef(null);
  const options = useMemo(() => {
    const collator = new Intl.Collator(copy.lang, { sensitivity: 'base' });
    return countryCodes.map((code) => ({ code, name: countryName(code, copy.lang) }))
      .sort((left, right) => collator.compare(left.name, right.name));
  }, [copy.lang]);
  const query = search.trim().toLocaleLowerCase(copy.lang);
  const matches = options.filter(({ code, name }) => !query ||
    name.toLocaleLowerCase(copy.lang).includes(query) || code.toLowerCase().includes(query));
  const choose = (event, code) => {
    onChange(code);
    event.currentTarget.closest('details').open = false;
    summary.current.focus();
  };
  return (
    <div className="account-field">
      <span>{copy.country}</span>
      <details className="account-country" onToggle={(event) => {
        if (event.currentTarget.open) panel.current?.scrollIntoView({ block: 'nearest' });
        else setSearch('');
      }} onKeyDown={(event) => {
        if (event.key !== 'Escape' || !event.currentTarget.open) return;
        event.preventDefault();
        event.stopPropagation();
        event.currentTarget.open = false;
        summary.current.focus();
      }}>
        <summary ref={summary} aria-label={value ? `${copy.country}: ${countryName(value, copy.lang)}` : copy.country}
          aria-invalid={error ? true : undefined} aria-describedby={error ? errorId : undefined}>
          {value ? <><CountryFlag code={value} locale={copy.lang} decorative />
            <span>{countryName(value, copy.lang)}</span></> : <><CountryGlobe /><span className="account-country__placeholder">{copy.chooseCountry}</span></>}
        </summary>
        <div ref={panel} className="account-country__panel">
          <div className="account-country__search">
            <input type="search" aria-label={copy.country} placeholder={copy.country}
              value={search} onChange={(event) => setSearch(event.target.value)} />
            {value && <button type="button" aria-label={copy.noCountry} title={copy.noCountry}
              onClick={(event) => choose(event, '')}><CountryGlobe /></button>}
          </div>
          <div className="account-country__options site-scrollbar">
            {matches.map(({ code, name }) => (
              <button key={code} type="button" onClick={(event) => choose(event, code)}>
                <CountryFlag code={code} locale={copy.lang} decorative />
                {name}
              </button>
            ))}
          </div>
        </div>
      </details>
      <input type="hidden" name="country" value={value} />
      <FieldError id={errorId}>{error}</FieldError>
    </div>
  );
}

export function PhoneField({ copy, country, value: controlledValue, onValueChange, error }) {
  const errorId = useId();
  const [localValue, setLocalValue] = useState('');
  const digits = controlledValue ?? localValue;
  const phoneCountry = phoneRegion(digits, country);
  return (
    <label className="account-field">
      <span>{copy.phone}</span>
      <span className="account-phone" dir="ltr">
        <CountryFlag code={phoneCountry} locale={copy.lang} />
        <span aria-hidden="true">+</span>
        <input type="tel" name="phone" inputMode="numeric" autoComplete="tel" className="ym-disable-keys"
          aria-invalid={error ? true : undefined} aria-describedby={error ? errorId : undefined}
          placeholder="1 (212) 555-0101" pattern="[1-9][0-9]{6,14}" value={digits} onChange={(event) => {
            (onValueChange ?? setLocalValue)(phoneDigits(event.target.value));
          }} />
      </span>
      <FieldError id={errorId}>{error}</FieldError>
    </label>
  );
}
