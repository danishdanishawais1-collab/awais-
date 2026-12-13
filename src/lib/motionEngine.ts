import type LenisType from 'lenis';
import type gsapType from 'gsap';
import type { ScrollTrigger as ScrollTriggerType } from 'gsap/ScrollTrigger';

interface MotionStack {
  gsap: typeof gsapType;
  ScrollTrigger: typeof ScrollTriggerType;
}

let stackPromise: Promise<MotionStack> | null = null;
let lenisInstance: LenisType | null = null;
let tickerCallback: ((time: number) => void) | null = null;
let lenisInitPromise: Promise<void> | null = null;

export async function loadGsapStack(): Promise<MotionStack> {
  if (!stackPromise) {
    stackPromise = Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(
      ([{ default: gsap }, { ScrollTrigger }]) => {
        gsap.registerPlugin(ScrollTrigger);
        return { gsap, ScrollTrigger };
      },
    );
  }
  return stackPromise;
}

export async function initDesktopSmoothScroll(): Promise<() => void> {
  if (typeof window === 'undefined') return () => {};
  const finePointer = window.matchMedia?.('(hover: hover) and (pointer: fine)')?.matches;
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
  if (!finePointer || reducedMotion || window.innerWidth < 768) {
    return () => {};
  }

  let cancelled = false;

  if (!lenisInitPromise) {
    lenisInitPromise = (async () => {
      try {
        const [{ default: Lenis }, { gsap, ScrollTrigger }] = await Promise.all([
          import('lenis'),
          loadGsapStack(),
        ]);
        if (cancelled || lenisInstance) return;

        const lenis = new Lenis({
          duration: 1.05,
          easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
          smoothWheel: true,
          wheelMultiplier: 0.95,
        });

        lenisInstance = lenis;
        lenis.on('scroll', ScrollTrigger.update);

        // Single unified ticker driving Lenis and GSAP ScrollTrigger together
        tickerCallback = (time: number) => {
          lenis.raf(time * 1000);
        };
        gsap.ticker.add(tickerCallback);
        gsap.ticker.lagSmoothing(0);
      } catch {
        // Safe fallback to native browser scroll
      }
    })();
  }

  await lenisInitPromise;

  return () => {
    cancelled = true;
  };
}

export async function destroyDesktopSmoothScroll(): Promise<void> {
  if (tickerCallback && stackPromise) {
    try {
      const { gsap } = await stackPromise;
      gsap.ticker.remove(tickerCallback);
    } catch {}
    tickerCallback = null;
  }
  if (lenisInstance) {
    lenisInstance.destroy();
    lenisInstance = null;
  }
  lenisInitPromise = null;
}

export function scrollToTopInstant(): void {
  if (typeof window === 'undefined') return;
  if (lenisInstance) {
    lenisInstance.scrollTo(0, { immediate: true, force: true });
  }
  window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
}

export async function refreshScrollTriggers(): Promise<void> {
  if (!stackPromise) return;
  try {
    const { ScrollTrigger } = await stackPromise;
    ScrollTrigger.refresh();
  } catch {}
}

export async function resetRouteScrollTriggers(): Promise<void> {
  if (!stackPromise) return;
  try {
    const { ScrollTrigger } = await stackPromise;
    ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
    ScrollTrigger.clearScrollMemory();
  } catch {}
}
