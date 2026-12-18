import './DialogCloseButton.css';

export function DialogCloseButton({ label, onClose }) {
  return (
    <button type="button" className="dialog-close" aria-label={label} onClick={onClose}>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
        strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
        <path d="M5 5l14 14M19 5 5 19" />
      </svg>
    </button>
  );
}
