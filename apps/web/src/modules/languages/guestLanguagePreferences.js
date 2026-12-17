export const guestLanguagePreferencesKey = 'anton-language-preferences:v1';

export function readGuestLanguagePreferences() {
  try {
    return JSON.parse(localStorage.getItem(guestLanguagePreferencesKey)) ?? {};
  } catch {
    return {};
  }
}
