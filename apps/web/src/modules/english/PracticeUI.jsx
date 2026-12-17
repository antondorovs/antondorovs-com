const paths = {
  words: 'M4 16 2 6l13-3 1 4 M7 9h15v12H7z M11 15h7',
  back: 'm15 5-7 7 7 7',
  forward: 'm9 5 7 7-7 7',
  grammar: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  sound: 'M3 9h4l5-4v14l-5-4H3zM16 9a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12',
  history: 'M3 4v16h18M7 16l4-5 4 2 6-7',
};

export function Icon({ name }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  );
}

export function Result({ title, rows, children }) {
  return (
    <div className="english__result">
      <h3 aria-live="polite">{title}</h3>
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
