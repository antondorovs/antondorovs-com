import { useSiteCopy } from '../../shared/i18n/LanguageProvider.jsx';
import { lazy, Suspense } from 'react';
import { useThemeMode } from '../../shared/theme/useThemeMode.js';
import './HomeBanner.css';

const SceneEffects = lazy(() => import('./SceneEffects.jsx'));

export function HomeBanner() {
  const copy = useSiteCopy();
  const { scene } = useThemeMode();

  return (
    <section className="home-banner">
      {scene && <Suspense fallback={null}><SceneEffects key={scene} scene={scene} /></Suspense>}
      <p className="home-banner__text" dir="auto">
        {copy.homeBanner.greeting}
      </p>
    </section>
  );
}
