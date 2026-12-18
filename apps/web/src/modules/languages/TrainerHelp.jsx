import { Fragment, useId, useMemo, useRef } from 'react';
import { DialogCloseButton } from '../../shared/ui/DialogCloseButton.jsx';
import { useLanguage } from '../../shared/i18n/LanguageProvider.jsx';
import { ratingLevels } from '../english/daily.js';
import { Icon } from '../english/PracticeUI.jsx';
import { trainerGuide } from './trainerGuide.js';

export function HelpButton({ label, caption, renderTrigger, icon = 'help', title = label, subtitle, children, actions }) {
  const { accountCopy } = useLanguage();
  const heading = useId();
  const dialog = useRef(null);
  const content = useRef(null);
  const open = () => {
    dialog.current.showModal();
    content.current.scrollTop = 0;
  };
  const close = () => dialog.current.close();

  return (
    <>
      {renderTrigger ? renderTrigger(open) : (
        <button type="button" className={caption ? "english__info-button" : "english__tool"} aria-haspopup="dialog"
          aria-label={label} title={label} onClick={open}>
          {caption ? <><span className="english__tool"><Icon name={icon} /></span><span className="english__muted">{caption}</span></> : <Icon name={icon} />}
        </button>
      )}
      <dialog ref={dialog} className="english__guide" aria-labelledby={heading}
        onClick={event => { if (event.target === event.currentTarget) close(); }}>
        <div className="english__guide-body">
          <div className="english__guide-heading">
            <h2 id={heading}>{title}</h2>
            <DialogCloseButton label={accountCopy.close} onClose={close} />
          </div>
          {subtitle && <p className="english__guide-count">{subtitle}</p>}
          <div ref={content} className="english__guide-content site-scrollbar" tabIndex={0} role="region" aria-labelledby={heading}>
            {children}
          </div>
          {actions && (
            <div className="english__guide-actions">
              {actions.map(({ label, run }) => (
                <button key={label} type="button" onClick={event => run(event.currentTarget)}>{label}</button>
              ))}
            </div>
          )}
        </div>
      </dialog>
    </>
  );
}

export function TrainerNavigation({ mode, onChange, copy }) {
  return (
    <div className="english__modes" role="group" aria-label={copy.heading}>
      {['words', 'grammar', 'stats'].map(option => (
        <button key={option} type="button" aria-pressed={mode === option} onClick={() => onChange(option)}>
          <Icon name={option === 'stats' ? 'history' : option} />{copy[option]}
        </button>
      ))}
    </div>
  );
}

export function WordHelp({ copy, courseId, count, openSettings, signedIn, inline }) {
  const { accountCopy, copy: siteCopy } = useLanguage();
  const guide = useMemo(() => trainerGuide(copy, count), [copy, count]);
  const actions = [{ label: guide.settings, run: openSettings }];
  if (!signedIn) actions.push({ label: accountCopy.signIn, run: trigger => openSettings(trigger, 'signIn') });

  function renderHint(open) {
    const [before, after] = copy.infoHint.split('{0}');
    return (
      <p className="english__goal-prompt">
        {before}<span className="english__inline-info">
          <button type="button" className="english__tool" aria-haspopup="dialog"
            aria-label={guide.words} title={guide.words} onClick={open}>
            <Icon name="help" />
          </button>{copy.info}
        </span>{after}
      </p>
    );
  }

  return (
    <HelpButton label={guide.words} caption={copy.info} renderTrigger={inline ? renderHint : undefined} actions={actions}
      subtitle={<>{siteCopy.interface.trainer.names[courseId]} · {guide.size}</>}>
      <p>{guide.adaptive}</p>
      <p>{guide.intro}{copy.lang === 'zh' ? '' : ' '}{guide.repetition}</p>
      <h3>{guide.how}</h3>
      <p>{guide.practice}</p>
      <p>{guide.ratingPrompt}</p>
      <dl className="english__guide-ratings">
        {ratingLevels.map(level => (
          <Fragment key={level}>
            <dt>{copy.ratings[level]}</dt>
            <dd>{guide.ratings[level]}</dd>
          </Fragment>
        ))}
      </dl>
      <p>{guide.retry}</p>
      <p>{guide.schedule}</p>
      <p>{guide.options}</p>
      <p>{guide.rollover}</p>
      <p>{guide.voice}</p>
      <p>{signedIn ? copy.accountStorage : guide.signIn}</p>
    </HelpButton>
  );
}

function GrammarExample({ section, lang }) {
  const [before, focus, after] = section.example;
  return (
    <div className="english__guide-example">
      <p lang={lang}>{before}<strong>{focus}</strong>{after}</p>
      <p lang="ru">{section.translation}</p>
    </div>
  );
}

export function GrammarRule({ label, title, sections, lang }) {
  return (
    <HelpButton label={label} icon="grammar" title={title}>
      {sections.map(section => (
        <section className="english__guide-rule" lang="ru" key={section.heading}>
          <h3>{section.heading}</h3>
          <p>{section.explanation}</p>
          <GrammarExample section={section} lang={lang} />
        </section>
      ))}
    </HelpButton>
  );
}

export function GrammarHelp({ copy }) {
  const guide = useMemo(() => trainerGuide(copy), [copy]);
  return (
    <HelpButton label={guide.grammar}>
      {guide.instructions.map(text => <p key={text}>{text}</p>)}
    </HelpButton>
  );
}
