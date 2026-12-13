import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { LazyMotion, MotionConfig } from 'framer-motion';
import { Header } from './Header';
import { Footer } from './Footer';
import {
  CustomCursor,
  RouteTransitionCurtain,
  ScrollProgressBar,
  StudioIntroOverlay,
  useIsTouchDevice,
  usePrefersReducedMotion,
} from './MotionPrimitives';
import {
  destroyDesktopSmoothScroll,
  initDesktopSmoothScroll,
  refreshScrollTriggers,
  resetRouteScrollTriggers,
  scrollToTopInstant,
} from '../lib/motionEngine';
import { useStudioData } from '../context/StudioDataContext';

const AskQuestionDrawer = lazy(() =>
  import('./AskQuestionDrawer').then((m) => ({ default: m.AskQuestionDrawer })),
);

const loadMotionFeatures = () => import('../lib/motionFeatures').then((m) => m.default);

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { pathname } = useLocation();
  const isTouch = useIsTouchDevice();
  const reduced = usePrefersReducedMotion();
  const { settings } = useStudioData();
  const [cookieDismissed, setCookieDismissed] = useState<boolean>(true);
  const [chatReady, setChatReady] = useState<boolean>(false);
  const prevPathRef = useRef<string>(pathname);

  // Sync cookie notice on client without hydration mismatch
  useEffect(() => {
    try {
      setCookieDismissed(localStorage.getItem('awais_cookie_notice') === '1');
    } catch {
      setCookieDismissed(false);
    }
  }, []);

  // Load chat widget after first idle OR first user interaction so initial JS stays tiny
  useEffect(() => {
    if (chatReady) return;
    let done = false;
    const activate = () => {
      if (done) return;
      done = true;
      setChatReady(true);
    };

    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    let idleId = 0;
    if (w.requestIdleCallback) {
      idleId = w.requestIdleCallback(activate, { timeout: 1800 });
    } else {
      idleId = window.setTimeout(activate, 1400);
    }

    const opts: AddEventListenerOptions = { once: true, passive: true };
    window.addEventListener('pointerdown', activate, opts);
    window.addEventListener('scroll', activate, opts);
    window.addEventListener('keydown', activate, opts);

    return () => {
      if (w.cancelIdleCallback) {
        w.cancelIdleCallback(idleId);
      } else {
        window.clearTimeout(idleId);
      }
      window.removeEventListener('pointerdown', activate);
      window.removeEventListener('scroll', activate);
      window.removeEventListener('keydown', activate);
    };
  }, [chatReady]);

  // Reset scroll & refresh ScrollTriggers cleanly on route navigation
  useEffect(() => {
    if (prevPathRef.current === pathname) return;
    prevPathRef.current = pathname;

    let cancelled = false;
    const syncRoute = async () => {
      await resetRouteScrollTriggers();
      if (cancelled) return;
      scrollToTopInstant();
      window.setTimeout(() => {
        if (!cancelled) void refreshScrollTriggers();
      }, 120);
    };
    void syncRoute();

    return () => {
      cancelled = true;
    };
  }, [pathname]);

  // Single unified Lenis + GSAP ScrollTrigger ticker on desktop only, dynamically loaded after paint
  useEffect(() => {
    if (isTouch || reduced || window.innerWidth < 768) {
      void destroyDesktopSmoothScroll();
      return;
    }

    let cancelled = false;
    const timer = window.setTimeout(() => {
      if (!cancelled) {
        void initDesktopSmoothScroll();
      }
    }, 180);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      void destroyDesktopSmoothScroll();
    };
  }, [isTouch, reduced]);

  // Analytics script injection ONLY if enabled in settings and strictly valid GA4 ID
  useEffect(() => {
    if (!settings.analyticsEnabled || !settings.analyticsId) return;
    const id = settings.analyticsId.trim();
    if (!/^G-[A-Z0-9]{4,20}$/.test(id)) return;

    if (!document.getElementById('studio-ga-script')) {
      const s = document.createElement('script');
      s.id = 'studio-ga-script';
      s.async = true;
      s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
      document.head.appendChild(s);

      const inline = document.createElement('script');
      inline.id = 'studio-ga-inline';
      inline.text = `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${id}');`;
      document.head.appendChild(inline);
    }
  }, [settings.analyticsEnabled, settings.analyticsId]);

  const dismissCookie = () => {
    setCookieDismissed(true);
    try {
      localStorage.setItem('awais_cookie_notice', '1');
    } catch {}
  };

  return (
    <LazyMotion features={loadMotionFeatures}>
      <MotionConfig reducedMotion="user">
        <div className="min-h-screen flex flex-col bg-white text-[#0B1F3A]">
          <StudioIntroOverlay />
          <RouteTransitionCurtain activeKey={pathname} />
          <ScrollProgressBar />
          <CustomCursor />
          <Header />

          <main className="flex-1">{children}</main>

          <Footer />

          {chatReady && (
            <Suspense fallback={null}>
              <AskQuestionDrawer />
            </Suspense>
          )}

          {settings.analyticsEnabled && !cookieDismissed && (
            <div
              role="region"
              aria-label="Cookie notice"
              className="fixed bottom-4 left-4 right-4 md:left-6 md:right-auto md:max-w-sm z-40 bg-white border border-[#E3E9F2] rounded-[10px] p-4 shadow-sm flex items-center justify-between gap-4"
            >
              <p className="text-xs text-[#5B6B82]">
                This site uses basic privacy-minded analytics to understand page visits.
              </p>
              <button
                type="button"
                onClick={dismissCookie}
                className="min-h-[40px] px-3.5 py-1.5 rounded-[8px] bg-[#0B1F3A] text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-transform duration-75 active:scale-[0.97]"
              >
                Okay
              </button>
            </div>
          )}
        </div>
      </MotionConfig>
    </LazyMotion>
  );
};
