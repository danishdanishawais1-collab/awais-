import React, { Suspense, lazy, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Header } from './Header';
import { Footer } from './Footer';
import {
  CustomCursor,
  ScrollProgressBar,
  useIsTouchDevice,
  usePrefersReducedMotion,
} from './MotionPrimitives';
import { useStudioData } from '../context/StudioDataContext';

const AskQuestionDrawer = lazy(() =>
  import('./AskQuestionDrawer').then((m) => ({ default: m.AskQuestionDrawer })),
);

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { pathname } = useLocation();
  const isTouch = useIsTouchDevice();
  const reduced = usePrefersReducedMotion();
  const { settings } = useStudioData();
  const [cookieDismissed, setCookieDismissed] = useState<boolean>(true);
  const [chatReady, setChatReady] = useState<boolean>(false);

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

  // Scroll to top immediately on route change
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [pathname]);

  // Lenis smooth scroll + GSAP ScrollTrigger on desktop only, dynamically loaded after paint
  useEffect(() => {
    if (isTouch || reduced || window.innerWidth < 768) return;

    let cancelled = false;
    let rafId = 0;
    let destroyLenis: (() => void) | null = null;

    const initSmoothScroll = async () => {
      try {
        const [{ default: Lenis }, { default: gsap }, { ScrollTrigger }] = await Promise.all([
          import('lenis'),
          import('gsap'),
          import('gsap/ScrollTrigger'),
        ]);
        if (cancelled) return;
        gsap.registerPlugin(ScrollTrigger);

        const lenis = new Lenis({
          duration: 1.0,
          easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
          smoothWheel: true,
        });

        lenis.on('scroll', ScrollTrigger.update);

        const raf = (time: number) => {
          lenis.raf(time);
          rafId = window.requestAnimationFrame(raf);
        };
        rafId = window.requestAnimationFrame(raf);
        destroyLenis = () => {
          window.cancelAnimationFrame(rafId);
          lenis.destroy();
        };
      } catch {
        // Fallback smoothly to native scrolling
      }
    };

    const timer = window.setTimeout(() => void initSmoothScroll(), 200);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      destroyLenis?.();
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
    <div className="min-h-screen flex flex-col bg-white text-[#0B1F3A]">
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
  );
};
