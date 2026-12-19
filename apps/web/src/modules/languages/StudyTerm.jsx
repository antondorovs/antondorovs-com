// Reserve the same line for every foreign term, including untagged cards.
// Until the answer is revealed even the label text is absent from the DOM.
export function StudyTerm({ label, visible = true, audio, children }) {
  return (
    <div className="english__term english__study-term">
      <div className="english__study-text">
        {visible && label && <span className="english__part-of-speech">{label}</span>}
        {children}
      </div>
      {audio}
    </div>
  );
}
