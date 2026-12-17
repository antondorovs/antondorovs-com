import { useState } from 'react';
import { DropdownChoices } from '../../shared/ui/Dropdown.jsx';
import { useLanguage } from '../../shared/i18n/LanguageProvider.jsx';
import { wordGoals } from '../english/daily.js';
import { coursePreferences, voiceModes } from '../languages/languagePreferences.js';
import { vocabularySpeechLocales } from '../languages/vocabularySpeech.js';
import { useAccount } from './AccountProvider.jsx';
import { accountErrorText } from './accountCopy.js';

const labels = {
  en: ['Language to study', 'Voice', 'Male', 'Female', 'Combo'],
  ru: ['Язык для изучения', 'Голос', 'Мужской', 'Женский', 'Комбо'],
  fr: ['Langue étudiée', 'Voix', 'Masculine', 'Féminine', 'Alternance'],
  sr: ['Jezik za učenje', 'Glas', 'Muški', 'Ženski', 'Naizmenično'],
  es: ['Idioma de estudio', 'Voz', 'Masculina', 'Femenina', 'Alternar'],
  de: ['Lernsprache', 'Stimme', 'Männlich', 'Weiblich', 'Abwechselnd'],
  zh: ['学习语言', '语音', '男声', '女声', '交替'],
};

export function LanguageSettings({ copy, onDone, initialCourse = 'en' }) {
  const { user, guestPreferences, saveLanguageSettings } = useAccount();
  const { language, copy: siteCopy } = useLanguage();
  const { trainer } = siteCopy.interface;
  const [courseLabel, voiceLabel, ...voiceLabels] = labels[language] ?? labels.en;
  const profile = user ?? guestPreferences;
  const [course, setCourse] = useState(initialCourse);
  const [drafts, setDrafts] = useState({});
  const [autoplay, setAutoplay] = useState(profile.autoplayWords !== false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const current = coursePreferences(profile, course);
  const goal = drafts[course]?.dailyWordGoal ?? current.goal;
  const voice = drafts[course]?.voiceMode ?? current.voiceMode;
  const format = new Intl.NumberFormat(copy.lang);
  const options = wordGoals.map(id => ({ id, label: format.format(id) }));
  if (!wordGoals.includes(current.goal)) {
    options.unshift({ id: current.goal, label: format.format(current.goal), disabled: true });
  }
  const languages = Object.keys(vocabularySpeechLocales).map(id => ({ id, label: trainer.names[id] }));

  function edit(field, value) {
    setDrafts(previous => ({ ...previous, [course]: { ...previous[course], [field]: value } }));
  }

  async function submit(event) {
    event.preventDefault();
    if (saving) return;
    const updates = Object.entries(drafts).flatMap(([language, draft]) => {
      const original = coursePreferences(profile, language);
      const change = {};
      if (draft.dailyWordGoal !== undefined && draft.dailyWordGoal !== original.goal) change.dailyWordGoal = draft.dailyWordGoal;
      if (draft.voiceMode !== undefined && draft.voiceMode !== original.voiceMode) change.voiceMode = draft.voiceMode;
      return Object.keys(change).length ? [{ language, ...change }] : [];
    });
    if (!updates.length && autoplay === (profile.autoplayWords !== false)) {
      onDone();
      return;
    }
    setSaving(true);
    setError('');
    try {
      const preferences = updates.length ? { languageSettings: updates } : {};
      if (autoplay !== (profile.autoplayWords !== false)) preferences.autoplayWords = autoplay;
      await saveLanguageSettings(preferences);
      onDone();
    } catch (problem) {
      setError(problem.message);
      setSaving(false);
    }
  }

  return (
    <form className="account-form ym-disable-submit" onSubmit={submit} aria-busy={saving}>
      <div className="account-field">
        <span>{courseLabel}</span>
        <DropdownChoices label={courseLabel} options={languages} value={course} onChange={setCourse}
          disabled={saving} initialFocus />
      </div>
      <div className="account-field">
        <span>{trainer.dailyGoal}</span>
        <DropdownChoices label={trainer.dailyGoal} options={options} value={goal}
          onChange={value => edit('dailyWordGoal', value)} disabled={saving} />
      </div>
      <div className="account-field">
        <span>{voiceLabel}</span>
        <DropdownChoices label={voiceLabel} options={voiceModes.map((id, index) => ({ id, label: voiceLabels[index] }))}
          value={voice} onChange={value => edit('voiceMode', value)} disabled={saving} />
      </div>
      <label className="account-language-audio">
        <input type="checkbox" checked={autoplay} disabled={saving} onChange={event => setAutoplay(event.target.checked)} />
        <span>{trainer.autoplay ?? 'Play audio after correct answers'}</span>
      </label>
      {error && <p className="account-error" role="alert">{accountErrorText(copy, error)}</p>}
      <div className="account-form__actions">
        <button type="submit" disabled={saving}>{saving ? copy.loading : copy.save}</button>
        <button type="button" disabled={saving} onClick={onDone}>{copy.cancel}</button>
      </div>
    </form>
  );
}
