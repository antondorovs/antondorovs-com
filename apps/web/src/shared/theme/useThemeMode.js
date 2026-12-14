import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { themeModes, themeScenes } from './themeScenes.js';

const STORAGE_KEY = 'anton-theme-mode';
export const ThemeContext = createContext(null);
export const useThemeMode = () => useContext(ThemeContext);
const FALLBACK_THEME = 'dark';

function getStoredThemeMode() {
  if (typeof window === 'undefined') {
    return null;
  }

  try {
    const storedMode = window.localStorage.getItem(STORAGE_KEY);
    return themeModes.includes(storedMode) ? storedMode : null;
  } catch {
    return null;
  }
}

function getInitialThemeMode() {
  return getStoredThemeMode() ?? 'auto';
}

function getSystemThemeMedia() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return null;
  }

  return window.matchMedia('(prefers-color-scheme: dark)');
}

function resolveSystemTheme() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return FALLBACK_THEME;
  }

  if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
    return 'dark';
  }

  if (window.matchMedia('(prefers-color-scheme: light)').matches) {
    return 'light';
  }

  return FALLBACK_THEME;
}

function persistThemeMode(mode) {
  try {
    window.localStorage.setItem(STORAGE_KEY, mode);
  } catch {
    // A blocked storage write should not prevent the visual theme from working.
  }
}

export function useThemePreferences() {
  const [themeMode, setThemeMode] = useState(getInitialThemeMode);
  const [systemTheme, setSystemTheme] = useState(resolveSystemTheme);
  const hasStoredThemeMode = useRef(getStoredThemeMode() !== null);
  const scene = Object.hasOwn(themeScenes, themeMode) ? themeMode : null;
  const effectiveTheme = scene ? themeScenes[scene].scheme : themeMode === 'auto' ? systemTheme : themeMode;

  const selectThemeMode = (mode) => {
    if (!themeModes.includes(mode)) {
      return;
    }

    hasStoredThemeMode.current = true;
    setThemeMode(mode);
  };

  useLayoutEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = effectiveTheme;
    if (scene) root.dataset.scene = scene;
    else delete root.dataset.scene;
    root.style.colorScheme = effectiveTheme;
  }, [effectiveTheme, scene]);

  useEffect(() => {
    if (!hasStoredThemeMode.current && themeMode === 'auto') {
      return;
    }

    hasStoredThemeMode.current = true;
    persistThemeMode(themeMode);
  }, [themeMode]);

  useEffect(() => {
    const media = getSystemThemeMedia();

    if (!media) {
      setSystemTheme(FALLBACK_THEME);
      return undefined;
    }

    const updateSystemTheme = () => {
      setSystemTheme(media.matches ? 'dark' : 'light');
    };

    updateSystemTheme();

    if (typeof media.addEventListener === 'function') {
      media.addEventListener('change', updateSystemTheme);

      return () => {
        media.removeEventListener('change', updateSystemTheme);
      };
    }

    media.addListener(updateSystemTheme);

    return () => {
      media.removeListener(updateSystemTheme);
    };
  }, []);

  return {
    scene,
    effectiveTheme,
    themeMode,
    selectThemeMode,
  };
}
