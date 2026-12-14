import { useState } from 'react';
import { useSiteCopy } from '../../shared/i18n/LanguageProvider.jsx';
import { dailyLimit, wordGoals } from '../english/daily.js';
import { useAccount } from './AccountProvider.jsx';
import { accountErrorText } from './accountCopy.js';

export function LanguageSettings({ copy, onDone }) {
  const { user, mutate } = useAccount();
  const { trainer } = useSiteCopy().interface;
  const currentGoal = user.dailyWordGoal ?? dailyLimit;
  const [goal, setGoal] = useState(currentGoal);
  const [autoplay, setAutoplay] = useState(user.autoplayWords !== false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const format = new Intl.NumberFormat(copy.lang);

  async function submit(event) {
    event.preventDefault();
    if (saving) return;
    if (goal === currentGoal && autoplay === (user.autoplayWords !== false)) {
      onDone();
      return;
    }
    setSaving(true);
    setError('');
    try {
      const preferences = goal === currentGoal ? { autoplayWords: autoplay } : { dailyWordGoal: goal, autoplayWords: autoplay };
      await mutate('languageGoal', preferences);
      onDone();
    } catch (problem) {
      setError(problem.message);
      setSaving(false);
    }
  }

  return (
    <form className="account-form ym-disable-submit" onSubmit={submit} aria-busy={saving}>
      <label className="account-field">
        <span>{trainer.dailyGoal}</span>
        <select value={goal} disabled={saving} onChange={event => setGoal(Number(event.target.value))} data-initial-focus>
          {!wordGoals.includes(currentGoal) && <option value={currentGoal} disabled>{format.format(currentGoal)}</option>}
          {wordGoals.map(value => <option key={value} value={value}>{format.format(value)}</option>)}
        </select>
      </label>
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
