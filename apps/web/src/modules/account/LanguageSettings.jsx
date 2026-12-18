import { useState } from 'react';
import { DropdownChoices } from '../../shared/ui/Dropdown.jsx';
import { useLanguage } from '../../shared/i18n/LanguageProvider.jsx';
import { wordGoals } from '../english/daily.js';
import { coursePreferences, courseUpdates, voiceOptions } from '../languages/languagePreferences.js';
import { vocabularySpeechLocales } from '../languages/vocabularySpeech.js';
import { useAccount } from './AccountProvider.jsx';
import { accountErrorText } from './accountCopy.js';

const labels = {
  en: ['Language to study', 'Voice', 'Combo', 'Male', 'Female', 'Off'],
  ru: ['Язык для изучения', 'Голос', 'Комбо', 'Мужской', 'Женский', 'Отключить'],
  fr: ['Langue étudiée', 'Voix', 'Alternance', 'Masculine', 'Féminine', 'Désactiver'],
  sr: ['Jezik za učenje', 'Glas', 'Naizmenično', 'Muški', 'Ženski', 'Isključi'],
  es: ['Idioma de estudio', 'Voz', 'Alternar', 'Masculina', 'Femenina', 'Desactivar'],
  de: ['Lernsprache', 'Stimme', 'Abwechselnd', 'Männlich', 'Weiblich', 'Ausschalten'],
  zh: ['学习语言', '语音', '交替', '男声', '女声', '关闭'],
};

export function LanguageSettings({ copy, onDone, initialCourse = 'en' }) {
  const { user, guestPreferences, saveLanguageSettings } = useAccount();
  const { language, copy: siteCopy } = useLanguage();
  const { trainer } = siteCopy.interface;
  const [courseLabel, voiceLabel, ...voiceLabels] = labels[language] ?? labels.en;
  const profile = user ?? guestPreferences;
  const [course, setCourse] = useState(initialCourse);
  const [drafts, setDrafts] = useState({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const current = coursePreferences(profile, course);
  const goal = drafts[course]?.dailyWordGoal ?? current.goal;
  const voice = drafts[course]?.voice ?? (current.autoplay ? current.voiceMode : 'off');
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
    const updates = courseUpdates(profile, drafts);
    if (!updates.length) {
      onDone();
      return;
    }
    setSaving(true);
    setError('');
    try {
      await saveLanguageSettings({ languageSettings: updates });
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
        <DropdownChoices label={voiceLabel} options={voiceOptions.map((id, index) => ({ id, label: voiceLabels[index] }))}
          value={voice} onChange={value => edit('voice', value)} disabled={saving} />
      </div>
      <div className="account-field">
        <p className="account-error account-submit-notice" role="alert">{error && accountErrorText(copy, error)}</p>
        <div className="account-form__actions">
          <button type="submit" disabled={saving}>{saving ? copy.loading : copy.save}</button>
          <button type="button" disabled={saving} onClick={onDone}>{copy.cancel}</button>
        </div>
      </div>
    </form>
  );
}
