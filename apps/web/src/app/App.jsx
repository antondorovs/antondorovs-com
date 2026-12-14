import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { HomePage } from '../pages/HomePage/HomePage.jsx';
import { LoadingIndicator, LoadErrorBoundary } from '../shared/ui/DeferredContent.jsx';
import { AnalyticsScripts } from '../modules/analytics/AnalyticsScripts.jsx';
import { ConsentBanner } from '../modules/privacy/ConsentBanner.jsx';
import { AccountProvider } from '../modules/account/AccountProvider.jsx';
import { PageScrollbar } from '../shared/ui/PageScrollbar.jsx';
import { ThemeContext, useThemePreferences } from '../shared/theme/useThemeMode.js';
import { getCourseByRoute, getGameByRoute, getPagePath, isPrivacyPolicyRoute, privacyAnalyticsRoute } from './routes.js';

import { useSiteCopy } from '../shared/i18n/LanguageProvider.jsx';

const ROUTE_TRANSITION_DURATION_MS = 300;
const EnglishPage = lazy(() => import('../pages/EnglishPage/EnglishPage.jsx'));
const LanguagePage = lazy(() => import('../pages/LanguagePage/LanguagePage.jsx'));
const GamePage = lazy(() => import('../pages/GamePage/GamePage.jsx').then((m) => ({ default: m.GamePage })));
const PrivacyPolicyPage = lazy(() => import('../pages/PrivacyPolicyPage/PrivacyPolicyPage.jsx').then((m) => ({ default: m.PrivacyPolicyPage })));

export function App() {
  const theme = useThemePreferences();
  const { feedback } = useSiteCopy().interface;
  const { pathname, hash } = useSiteRoute();
  const path = getPagePath(pathname, hash);
  const game = getGameByRoute(path);
  const course = getCourseByRoute(path);
  const isPrivacyPolicy = isPrivacyPolicyRoute(hash);
  const initialAnchorAligned = useRef(false);

  useLayoutEffect(() => {
    if (initialAnchorAligned.current) return;
    initialAnchorAligned.current = true;
    // The dictionary may arrive after the browser's initial hash-scroll attempt.
    if (!game && !isPrivacyPolicy && hash.startsWith('#') && !hash.startsWith('#/')) {
      document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'auto', block: 'start' });
    }
  }, [game, hash, isPrivacyPolicy]);

  useEffect(() => {
    if (game || course) {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    }
  }, [game, course]);

  useLayoutEffect(() => {
    const root = document.documentElement;

    if (!['pending', 'entering'].includes(root.dataset.routeTransition) || game || isPrivacyPolicy) {
      return undefined;
    }

    const targetId = hash.startsWith('#') && !hash.startsWith('#/') ? hash.slice(1) : '';
    const targetElement = targetId ? document.getElementById(targetId) : null;

    if (!targetElement) {
      delete root.dataset.routeTransition;
      return undefined;
    }

    targetElement.scrollIntoView({ behavior: 'auto', block: 'start' });
    root.dataset.routeTransition = 'entering';

    let transitionTimeoutId;
    const animationFrameId = window.requestAnimationFrame(() => {
      root.dataset.routeTransition = 'visible';
      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      transitionTimeoutId = window.setTimeout(
        () => delete root.dataset.routeTransition,
        prefersReducedMotion ? 1 : ROUTE_TRANSITION_DURATION_MS,
      );
    });

    return () => {
      window.cancelAnimationFrame(animationFrameId);
      window.clearTimeout(transitionTimeoutId);

      if (root.dataset.routeTransition === 'visible') {
        delete root.dataset.routeTransition;
      }
    };
  }, [game, hash, isPrivacyPolicy]);

  return (
    <ThemeContext.Provider value={theme}>
      <AccountProvider>
        <AnalyticsScripts />
        <LoadErrorBoundary feedback={feedback} key={game?.key ?? (isPrivacyPolicy ? 'privacy' : course?.slug ?? 'home')}>
          <Suspense fallback={<LoadingIndicator label={feedback.loading} />}>
            {isPrivacyPolicy ? <PrivacyPolicyPage showAnalyticsSection={hash === privacyAnalyticsRoute} />
              : game ? <GamePage game={game} />
                : course?.id === 'en' ? <EnglishPage />
                  : course ? <LanguagePage course={course} /> : <HomePage />}
          </Suspense>
        </LoadErrorBoundary>
        <ConsentBanner />
        <PageScrollbar />
      </AccountProvider>
    </ThemeContext.Provider>
  );
}

function useSiteRoute() {
  const [url, setUrl] = useState(window.location.href);

  useLayoutEffect(() => {
    const update = () => {
      const { pathname, hash, search } = window.location;
      if (pathname === '/' && hash) {
        const path = getPagePath(pathname, hash);
        const page = getGameByRoute(path) ?? getCourseByRoute(path);
        if (page) window.history.replaceState(window.history.state, '', page.route + search);
      }
      setUrl(window.location.href);
    };
    const events = ['hashchange', 'popstate'];
    update();
    events.forEach((event) => window.addEventListener(event, update));
    return () => events.forEach((event) => window.removeEventListener(event, update));
  }, []);

  return new URL(url);
}
