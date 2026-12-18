import { dailyLimit, supportedWordGoal } from '../english/daily.js';

const voiceModes = ['combo', 'male', 'female'];
export const voiceOptions = [...voiceModes, 'off'];
export const firstVoices = { en: 'male', fr: 'female', sr: 'male', es: 'male', de: 'male', zh: 'female' };

export function coursePreferences(profile, language) {
  const course = profile?.languageSettings?.[language];
  const goal = course?.dailyWordGoal ?? profile?.dailyWordGoal;
  return {
    goal: supportedWordGoal(goal) ? goal : dailyLimit,
    voiceMode: voiceModes.includes(course?.voiceMode) ? course.voiceMode : 'combo',
    autoplay: course?.autoplay ?? (profile?.autoplayWords !== false),
  };
}

export function courseUpdates(profile, drafts) {
  return Object.entries(drafts).flatMap(([language, draft]) => {
    const original = coursePreferences(profile, language);
    const change = {};
    if (draft.dailyWordGoal !== undefined && draft.dailyWordGoal !== original.goal) {
      change.dailyWordGoal = draft.dailyWordGoal;
    }
    if (draft.voice !== undefined) {
      // Disabling autoplay keeps the selected voice for the speaker button.
      const enabled = draft.voice !== 'off';
      if (enabled !== original.autoplay) change.autoplay = enabled;
      if (enabled && draft.voice !== original.voiceMode) change.voiceMode = draft.voice;
    }
    return Object.keys(change).length ? [{ language, ...change }] : [];
  });
}

export function voiceForCard(language, mode, index = 0) {
  if (mode === 'male' || mode === 'female') return mode;
  const first = firstVoices[language] ?? 'male';
  return index % 2 === 0 ? first : first === 'male' ? 'female' : 'male';
}
