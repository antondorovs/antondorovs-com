import { dailyLimit, supportedWordGoal } from '../english/daily.js';

export const voiceModes = ['male', 'female', 'combo'];
export const firstVoices = { en: 'male', fr: 'female', sr: 'male', es: 'male', de: 'male', zh: 'female' };
export const guestLanguagePreferencesKey = 'anton-language-preferences:v1';

export function coursePreferences(profile, language) {
  const course = profile?.languageSettings?.[language];
  const goal = course?.dailyWordGoal ?? profile?.dailyWordGoal;
  return {
    goal: supportedWordGoal(goal) ? goal : dailyLimit,
    voiceMode: voiceModes.includes(course?.voiceMode) ? course.voiceMode : 'combo',
    autoplay: profile?.autoplayWords !== false,
  };
}

export function voiceForCard(language, mode, index = 0) {
  if (mode === 'male' || mode === 'female') return mode;
  const first = firstVoices[language] ?? 'male';
  return index % 2 === 0 ? first : first === 'male' ? 'female' : 'male';
}

export function readGuestLanguagePreferences() {
  try {
    return JSON.parse(localStorage.getItem(guestLanguagePreferencesKey)) ?? {};
  } catch {
    return {};
  }
}
