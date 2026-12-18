import { useEffect, useId, useRef, useState } from 'react';
import './Dropdown.css';

export function Dropdown({ label, value, children, className = '', disabled, initialFocus, invalid, describedBy, onClose, anchorRef, preferBelow = false }) {
  const id = useId();
  const trigger = useRef(null);
  const panel = useRef(null);
  const [open, setOpen] = useState(false);

  function place() {
    const button = (anchorRef?.current ?? trigger.current).getBoundingClientRect();
    const viewport = window.visualViewport;
    const top = (viewport?.offsetTop ?? 0) + 8;
    const bottom = (viewport?.offsetTop ?? 0) + (viewport?.height ?? window.innerHeight) - 8;
    const gap = 4;
    const above = Math.max(0, button.top - top - gap);
    const below = Math.max(0, bottom - button.bottom - gap);
    const menu = panel.current;
    const preferredHeight = preferBelow ? 144 : 280;
    const flip = below < Math.min(menu.scrollHeight || preferredHeight, preferredHeight) && above > below;
    Object.assign(menu.style, {
      left: button.left + 'px',
      width: button.width + 'px',
      top: flip ? 'auto' : button.bottom + gap + 'px',
      bottom: flip ? window.innerHeight - button.top + gap + 'px' : 'auto',
      maxHeight: Math.min(360, flip ? above : below) + 'px',
    });
  }

  useEffect(() => {
    if (!open) return;
    const viewport = window.visualViewport;
    window.addEventListener('resize', place);
    window.addEventListener('scroll', place, true);
    viewport?.addEventListener('resize', place);
    viewport?.addEventListener('scroll', place);
    return () => {
      window.removeEventListener('resize', place);
      window.removeEventListener('scroll', place, true);
      viewport?.removeEventListener('resize', place);
      viewport?.removeEventListener('scroll', place);
    };
  }, [open]);

  function close() {
    panel.current.hidePopover();
    trigger.current.focus({ preventScroll: true });
  }

  function moveFocus(event) {
    const keys = ['ArrowDown', 'ArrowUp', 'Home', 'End'];
    if (!keys.includes(event.key) || event.target.matches('input')) return;
    const choices = [...panel.current.querySelectorAll('button:not(:disabled)')];
    if (!choices.length) return;
    event.preventDefault();
    const current = choices.indexOf(document.activeElement);
    const position = event.key === 'Home' ? 0 : event.key === 'End' ? choices.length - 1
      : event.key === 'ArrowDown' ? (current + 1) % choices.length
        : (current < 1 ? choices.length : current) - 1;
    choices[position].focus();
  }

  return (
    <div className={'app-dropdown ' + className}>
      <button ref={trigger} type="button" className="app-dropdown__trigger" popoverTarget={id}
        aria-label={label ? (typeof value === 'string' && value ? label + ', ' + value : label) : undefined}
        aria-controls={id} aria-invalid={invalid} aria-describedby={describedBy} disabled={disabled}
        data-initial-focus={initialFocus ? '' : undefined}
        onKeyDown={event => {
          if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
          event.preventDefault();
          if (!panel.current.matches(':popover-open')) panel.current.showPopover({ source: trigger.current });
          moveFocus(event);
        }}>
        <span className="app-dropdown__value">{value}</span>
        <svg className="app-dropdown__arrow" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
          <path d="m4 6 4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      </button>
      <div ref={panel} id={id} popover="auto" className="app-dropdown__panel site-scrollbar"
        onBeforeToggle={event => { if (event.nativeEvent.newState === 'open') place(); }}
        onToggle={() => {
          const isOpen = panel.current.matches(':popover-open');
          setOpen(isOpen);
          if (isOpen) {
            panel.current.scrollTop = 0;
            place();
            panel.current.querySelector('[data-dropdown-focus]')?.focus({ preventScroll: true });
          } else onClose?.();
        }}
        onKeyDown={moveFocus}>
        {children(close)}
      </div>
    </div>
  );
}

export function DropdownChoices({ label, value, options, onChange, disabled, initialFocus }) {
  return (
    <Dropdown label={label} value={options.find(option => option.id === value)?.label}
      disabled={disabled} initialFocus={initialFocus}>
      {close => (
        <ul aria-label={label}>
          {options.map(option => (
            <li key={option.id}>
              <button type="button" disabled={option.disabled}
                aria-current={option.id === value ? 'true' : undefined}
                onClick={() => { close(); onChange(option.id); }}>
                {option.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </Dropdown>
  );
}
