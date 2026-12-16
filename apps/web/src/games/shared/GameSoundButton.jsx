import { createPortal } from 'react-dom';
import { useGameSession } from './GameSession.jsx';

export function GameSoundButton({ muted, onToggle }) {
  const { copy, fieldRef, running, toolbarActions } = useGameSession();
  if (!toolbarActions) return null;

  const toggleSound = (event) => {
    onToggle();
    // Clicks and taps return control to the game. Keyboard activation keeps button focus.
    if (running && event.detail > 0) fieldRef.current?.focus({ preventScroll: true });
  };

  return createPortal(
    <button type="button" className="game-session__icon" aria-label={copy.sound} aria-pressed={!muted}
      title={muted ? copy.unmuteSound : copy.muteSound} onClick={toggleSound}>
      <svg className="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"
        strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 9h4l5-4v14l-5-4H3z" />
        {muted ? <path d="m16 10 5 5m0-5-5 5" /> : <path d="M16 9a4 4 0 0 1 0 6m2.5-8a7 7 0 0 1 0 10" />}
      </svg>
    </button>, toolbarActions,
  );
}
