import { lazy, Suspense } from 'react';
import { useThemeMode } from '../../shared/theme/useThemeMode.js';
import './HomeBanner.css';

const SceneEffects = lazy(() => import('./SceneEffects.jsx'));

export function HomeBanner() {
  const { scene } = useThemeMode();

  return (
    <div className="home-banner" aria-hidden="true">
      {scene && <Suspense fallback={null}><SceneEffects key={scene} scene={scene} /></Suspense>}
    </div>
  );
}
