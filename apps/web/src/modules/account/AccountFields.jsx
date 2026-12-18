import { useId, useMemo, useRef, useState } from 'react';
import { Dropdown } from '../../shared/ui/Dropdown.jsx';
import {
  callingCode, cleanCountryQuery, countryCodes, countryTerms, formatPhone, limitPhoneInput, phoneDigits, phoneLimit, phonePlaceholder,
  searchCountries, withCallingCode,
} from './countryData.js';
import { CountryFlag, countryName } from './CountryFlag.jsx';

const nicknamePattern = '[A-Za-z0-9][A-Za-z0-9_\\-]{0,23}';
const formatNickname = (value) => value.replace(/[^A-Za-z0-9_-]/g, '').replace(/^[_-]+/, '');
const formatName = (value) => value.replace(/[^\p{L}\p{M}\p{Nd} .'’ʼ·-]/gu, '');
const formatPassword = (value) => value.replace(/[^!-~]/g, '');

function FieldError({ id, error }) {
  if (!error) return null;
  if (error.code === 'requiredField' || error.code === 'invalidPhone') {
    return <span id={id} hidden>{error.message}</span>;
  }
  return <span id={id} className="account-error" role="alert">{error.message}</span>;
}

export function Field({ label, format, required, onChange, trailing, error, renderFeedback, ...props }) {
  const id = useId();
  const message = <FieldError id={`${id}-error`} error={error} />;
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
      {renderFeedback ? renderFeedback(message) : message}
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

function CountryPicker({ value, onChange, copy, errorId, phoneAnchor }) {
  const phone = Boolean(phoneAnchor);
  const searchInput = useRef(null);
  const [search, setSearch] = useState('');
  const options = useMemo(() => {
    const collator = new Intl.Collator(copy.lang, { sensitivity: 'base' });
    return countryCodes.filter(code => !phone || callingCode[code])
      .map(code => {
        const name = countryName(code, copy.lang);
        return { code, name, prefix: callingCode[code], terms: countryTerms(code, name, countryName(code, 'en'), copy.lang) };
      })
      .sort((left, right) => collator.compare(left.name, right.name));
  }, [copy.lang, phone]);
  const matches = searchCountries(options, search, copy.lang);
  const name = countryName(value, copy.lang);
  const searchLabel = copy.phoneSearch;
  const label = phone ? [searchLabel, name, value && '+' + callingCode[value]].filter(Boolean).join(', ')
    : value ? copy.country + ', ' + name : copy.chooseCountry;
  return (
    <Dropdown className="account-country" preferBelow anchorRef={phoneAnchor} label={label}
      invalid={errorId ? true : undefined} describedBy={errorId} onClose={() => setSearch('')}
      value={<>
        {value ? <CountryFlag code={value} locale={copy.lang} decorative /> : <CountryGlobe />}
        {!phone && (value ? <span>{name}</span> : <span className="account-country__placeholder">{copy.chooseCountry}</span>)}
      </>}>
      {close => {
        function choose(code) {
          close();
          onChange(code);
        }
        return (
          <div className="account-country__panel" dir={copy.direction}>
            <div className="account-country__search">
              <input ref={searchInput} type="search" aria-label={searchLabel} placeholder={searchLabel} data-dropdown-focus
                autoComplete="off" value={search} onChange={event => setSearch(event.nativeEvent.isComposing
                  ? event.target.value : cleanCountryQuery(event.target.value))}
                onCompositionEnd={event => setSearch(cleanCountryQuery(event.currentTarget.value))}
                onKeyDown={event => {
                  if (event.key !== 'Enter' || event.nativeEvent.isComposing) return;
                  event.preventDefault();
                  if (search.trim() && matches.length === 1) choose(matches[0].code);
                }} />
              {search && (
                <button type="button" className="account-country__clear" aria-label={copy.clearSearch}
                  onClick={() => {
                    setSearch('');
                    searchInput.current.focus({ preventScroll: true });
                  }}>
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor"
                    strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
                    <path d="m4 4 8 8M12 4l-8 8" />
                  </svg>
                </button>
              )}
            </div>
            <div className="account-country__options">
              {!search && (
                <button type="button" aria-current={!value ? 'true' : undefined} onClick={() => choose('')}>
                  <CountryGlobe />{copy.noCountry}
                </button>
              )}
              {matches.map(({ code, name, prefix }) => (
                <button key={code} type="button" aria-current={code === value ? 'true' : undefined}
                  onClick={() => choose(code)}>
                  <CountryFlag code={code} locale={copy.lang} decorative />
                  <span>{name}</span>
                  {(phone || /^[+0-9]/.test(search)) && <bdi dir="ltr">+{prefix}</bdi>}
                </button>
              ))}
            </div>
          </div>
        );
      }}
    </Dropdown>
  );
}

export function CountryField({ value, onChange, copy, error }) {
  const errorId = useId();
  return (
    <div className="account-field">
      <span>{copy.country}</span>
      <CountryPicker value={value} onChange={onChange} copy={copy} errorId={error ? errorId : undefined} />
      <input type="hidden" name="country" value={value} />
      <FieldError id={errorId} error={error} />
    </div>
  );
}

export function PhoneField({ copy, country, value: controlledValue, onValueChange, onReset, error, original }) {
  const id = useId();
  const anchor = useRef(null);
  const input = useRef(null);
  const [localValue, setLocalValue] = useState('');
  // Follow the profile country until the user chooses a code or explicitly selects no country.
  const [selected, setSelected] = useState(null);
  const preferred = selected ?? country;
  const digits = controlledValue ?? localValue;
  const change = onValueChange ?? setLocalValue;
  const { text, region } = formatPhone(digits, preferred);
  const hint = phonePlaceholder(region);
  const full = digits.length >= phoneLimit(digits, preferred);

  function selectCountry(code) {
    setSelected(code);
    change(withCallingCode(digits, code));
    if (!code) onReset();
    input.current.focus({ preventScroll: true });
  }

  function editPhone(event) {
    const field = event.currentTarget;
    const raw = field.value;
    let next = phoneDigits(raw);
    let before = phoneDigits(raw.slice(0, field.selectionStart)).length;
    const type = event.nativeEvent.inputType;
    // When deleting a grouping space, remove the adjacent digit instead of reinserting the space.
    if (next === digits && raw.length < text.length &&
        (type === 'deleteContentBackward' || type === 'deleteContentForward')) {
      if (type === 'deleteContentBackward') before = Math.max(0, before - 1);
      next = next.slice(0, before) + next.slice(before + 1);
    }
    if (!type?.startsWith('delete')) {
      // Reject an extra keystroke even in the middle of a full number, without losing its last digit.
      if (full && next.length > digits.length && type === 'insertText') {
        next = digits;
        before = Math.max(0, before - 1);
      } else {
        next = limitPhoneInput(next, preferred);
      }
    }
    if (selected && !next.startsWith(callingCode[selected])) setSelected(null);
    const formatted = formatPhone(next).text;
    let caret = 0;
    for (; caret < formatted.length && before > 0; caret++) {
      if (/\d/.test(formatted[caret])) before--;
    }
    field.value = formatted;
    field.setSelectionRange(caret, caret);
    change(next);
  }

  return (
    <div className="account-field">
      <label htmlFor={id}>{copy.phone}</label>
      <div ref={anchor} className="account-phone" dir="ltr">
        <CountryPicker phoneAnchor={anchor} copy={copy} value={region} onChange={selectCountry} />
        <span aria-hidden="true">+</span>
        <span className="account-phone__number">
          <input id={id} ref={input} type="tel" name="phone" inputMode="tel" autoComplete="tel" className="ym-disable-keys"
            aria-invalid={error ? true : undefined} aria-describedby={error ? id + '-error' : undefined}
            maxLength={32}
            onPaste={event => {
              // A pasted international number replaces the current code as well as the subscriber number.
              if (/^(?:\+|00)/.test(event.clipboardData.getData('text').trim())) event.currentTarget.select();
            }}
            data-original-phone={original} placeholder={hint} value={text} onChange={editPhone} />
          {digits && digits === callingCode[region] && (
            <span className="account-phone__hint" aria-hidden="true">
              <span>{text}</span>{hint.slice(text.length)}
            </span>
          )}
        </span>
      </div>
      <FieldError id={id + '-error'} error={error} />
    </div>
  );
}
