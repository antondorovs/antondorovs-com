import { useId, useMemo, useRef, useState } from 'react';
import { callingRegions, countryCodes } from './countryData.js';
import { CountryFlag, countryName } from './CountryFlag.jsx';

const nicknamePattern = '[A-Za-z][A-Za-z0-9_\\-]{0,23}';
const formatNickname = (value) => value.replace(/[^A-Za-z0-9_-]/g, '').replace(/^[^A-Za-z]+/, '');
const formatName = (value) => value.replace(/[^\p{L}\p{M} .'’ʼ·-]/gu, '');
export const formatPassword = (value) => value.replace(/[^!-~]/g, '');
export const phoneDigits = (value) => (value ?? '').replace(/[^0-9]/g, '').slice(0, 15);

export function Field({ label, hint, format, required, onChange, ...props }) {
  const hintId = useId();
  return (
    <label className="account-field">
      <span>{label}{required && <span aria-hidden="true"> *</span>}</span>
      <input {...props} required={required} className="ym-disable-keys" aria-describedby={hint ? hintId : undefined}
        onChange={(event) => {
          if (format) event.target.value = format(event.target.value);
          onChange?.(event);
        }} />
      {hint && <small id={hintId}>{hint}</small>}
    </label>
  );
}

export function NicknameField({ copy, ...props }) {
  return <Field name="nickname" label={copy.nickname} autoComplete="username" dir="ltr" required
    pattern={nicknamePattern} maxLength={24} format={formatNickname} {...props} />;
}

export function NameField({ copy, ...props }) {
  return <Field name="name" label={copy.name} autoComplete="name" dir="auto"
    maxLength={100} format={formatName} {...props} />;
}

export function EmailField({ copy, ...props }) {
  return <Field name="email" label={copy.email} autoComplete="email" type="email" dir="ltr"
    maxLength={254} format={formatPassword} {...props} />;
}

export function CountryField({ value, onChange, copy }) {
  const [search, setSearch] = useState('');
  const searchInput = useRef(null);
  const summary = useRef(null);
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
        if (event.currentTarget.open) searchInput.current?.focus();
        else setSearch('');
      }} onKeyDown={(event) => {
        if (event.key !== 'Escape' || !event.currentTarget.open) return;
        event.preventDefault();
        event.stopPropagation();
        event.currentTarget.open = false;
        summary.current.focus();
      }}>
        <summary ref={summary} aria-label={value ? `${copy.country}: ${countryName(value, copy.lang)}` : copy.country}>
          <CountryFlag code={value} locale={copy.lang} decorative />
          <span>{countryName(value, copy.lang) || '—'}</span>
        </summary>
        <div className="account-country__options">
          <input ref={searchInput} type="search" aria-label={copy.country} placeholder={copy.country}
            value={search} onChange={(event) => setSearch(event.target.value)} />
          {!query && <button type="button" onClick={(event) => choose(event, '')}>—</button>}
          {matches.map(({ code, name }) => (
            <button key={code} type="button" onClick={(event) => choose(event, code)}>
              <CountryFlag code={code} locale={copy.lang} decorative />
              {name}
            </button>
          ))}
        </div>
      </details>
      <input type="hidden" name="country" value={value} />
    </div>
  );
}

export function PhoneField({ copy, country, value: controlledValue, onValueChange }) {
  const [localValue, setLocalValue] = useState('');
  const digits = controlledValue ?? localValue;
  const regions = callingRegions.find(([prefix]) => digits.startsWith(prefix))?.[1].split(' ') ?? [];
  const phoneCountry = !digits || regions.includes(country) ? country : regions.length === 1 ? regions[0] : null;
  return (
    <label className="account-field">
      <span>{copy.phone}</span>
      <span className="account-phone" dir="ltr">
        <CountryFlag code={phoneCountry} locale={copy.lang} />
        <span aria-hidden="true">+</span>
        <input type="tel" name="phone" inputMode="numeric" autoComplete="tel-national" className="ym-disable-keys"
          pattern="[1-9][0-9]{6,14}" value={digits} onChange={(event) => {
            (onValueChange ?? setLocalValue)(phoneDigits(event.target.value));
          }} />
      </span>
    </label>
  );
}
