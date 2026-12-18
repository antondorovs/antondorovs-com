const paths = {
  hourglass: 'M5 3h14M5 21h14M6 3v2c0 3 2 5 6 7 4-2 6-4 6-7V3M6 21v-2c0-3 2-5 6-7 4 2 6 4 6 7v2M9 18h6M10 7h4',
  target: 'M21 12a9 9 0 1 1-9-9 M17 12a5 5 0 1 1-5-5 M12 12l6-6 M18 6V3l3-2v3h3l-3 2z',
  trophy: 'M6 4h12v5a6 6 0 0 1-12 0z M6 6H3v2a5 5 0 0 0 5 5 M18 6h3v2a5 5 0 0 1-5 5 M12 15v3 M8 21h8 M10 18h4l2 3H8z',
  help: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6ZM14 2v6h6M8 10h3M8 14h8M8 18h8',
  words: 'M4 16 2 6l13-3 1 4 M7 9h15v12H7z M11 15h7',
  back: 'm15 5-7 7 7 7',
  forward: 'm9 5 7 7-7 7',
  grammar: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  sound: 'M3 9h4l5-4v14l-5-4H3zM16 9a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12',
  history: 'M3 4v16h18M7 16l4-5 4 2 6-7',
};

export function Icon({ name }) {
  if (name === 'translate') {
    return (
      <svg width="16" height="16" viewBox="0 0 160 160" fill="currentColor" aria-hidden="true">
        <path d="M16 51A70 70 0 0 1 86 11L87 3l19 18-23 7 2-8A61 61 0 0 0 24 55Z
          M146 99a70 70 0 0 1-65 50v8l-21-15 22-11v9a61 61 0 0 0 55-44Z" />
        <path fillRule="evenodd" d="M95 81l28-69h9l28 69h-11l-9-23h-26l-9 23Zm23-33h18l-9-22Z" />
        <path d="M1 71h30V60h9v11h30v9H59q-6 19-18 32 6 6 14 9l-4 9q-10-4-17-11-12 9-26 10l-1-9q12-1 21-8-9-10-15-25l9-3q5 13 13 22 10-11 14-26H1Z" />
      </svg>
    );
  }
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  );
}

export function Result({ title, rows, help, children }) {
  return (
    <div className="english__result">
      <div className="english__result-heading">
        <h3 aria-live="polite">{title}</h3>
        {help}
      </div>
      <dl>
        {rows.map(([label, value]) => (
          <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
        ))}
      </dl>
      <div className="english__actions">{children}</div>
    </div>
  );
}

export function SoundButton({ label, onPlay, onPrepare, lang, busy }) {
  return (
    <button className="english__speak" lang={lang} type="button" aria-label={label} aria-busy={busy || undefined}
      title={label} onPointerDown={onPrepare} onClick={onPlay}>
      {busy ? <span className="english__audio-loading" aria-hidden="true" /> : <Icon name="sound" />}
    </button>
  );
}
