import { useId, useMemo, useRef } from 'react';
import { useLanguage } from '../../shared/i18n/LanguageProvider.jsx';
import { Icon } from '../english/PracticeUI.jsx';
import { trainerGuide } from './trainerGuide.js';

export function HelpButton({ label, icon = 'help', title = label, children, actions }) {
  const { accountCopy } = useLanguage();
  const heading = useId();
  const trigger = useRef(null);
  const dialog = useRef(null);
  const close = () => dialog.current.close();

  return (
    <>
      <button ref={trigger} type="button" className="english__tool" aria-haspopup="dialog"
        aria-label={label} title={label} onClick={() => dialog.current.showModal()}>
        <Icon name={icon} />
      </button>
      <dialog ref={dialog} className="english__guide site-scrollbar" aria-labelledby={heading}
        onClick={event => { if (event.target === event.currentTarget) close(); }}>
        <div className="english__guide-body">
          <div className="english__guide-heading">
            <h2 id={heading}>{title}</h2>
            <button type="button" className="english__tool" aria-label={accountCopy.close} onClick={close}>
              <Icon name="close" />
            </button>
          </div>
          {children}
          {actions && (
            <div className="english__guide-actions">
              {actions.map(({ label, run }) => (
                <button key={label} type="button" onClick={() => { close(); run(trigger.current); }}>{label}</button>
              ))}
            </div>
          )}
        </div>
      </dialog>
    </>
  );
}

export function TrainerNavigation({ mode, onChange, copy, courseId, count, openSettings, signedIn }) {
  const { accountCopy, copy: siteCopy } = useLanguage();
  const guide = useMemo(() => trainerGuide(copy, count), [copy, count]);
  const actions = [{ label: guide.settings, run: openSettings }];
  if (!signedIn) actions.push({ label: accountCopy.register, run: trigger => openSettings(trigger, 'register') });

  return (
    <div className="english__toolbar">
      <div className="english__modes" role="group" aria-label={copy.heading}>
        {['words', 'grammar', 'stats'].map(option => (
          <button key={option} type="button" aria-pressed={mode === option} onClick={() => onChange(option)}>
            <Icon name={option === 'stats' ? 'history' : option} />{copy[option]}
          </button>
        ))}
      </div>
      {mode === 'words' && (
        <HelpButton label={guide.words} actions={actions}>
          <p className="english__guide-count">{siteCopy.interface.trainer.names[courseId]} · {guide.size}</p>
          <p>{guide.practice}</p>
          <p>{guide.ratings}</p>
          <p>{guide.schedule}</p>
          <p>{guide.options}</p>
          <p className="english__muted">{signedIn ? copy.accountStorage : guide.register}</p>
        </HelpButton>
      )}
      {mode === 'grammar' && (
        <HelpButton label={guide.grammar}>
          {guide.instructions.map(text => <p key={text}>{text}</p>)}
        </HelpButton>
      )}
    </div>
  );
}
