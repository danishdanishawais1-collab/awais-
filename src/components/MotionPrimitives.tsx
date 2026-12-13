import React, { useEffect, useRef, useState } from 'react';
import { InstantLink } from './InstantLink';
import { getResponsiveImageAttrs } from '../lib/imageAttrs';
import { StudioLogo } from './StudioLogo';

export const EDITORIAL_EASE = [0.22, 1, 0.36, 1] as const;

export function useHasHydrated(): boolean {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    setHydrated(true);
  }, []);
  return hydrated;
}

export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState<boolean>(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const handler = () => setReduced(mq.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  return reduced;
}

export function useIsTouchDevice(): boolean {
  const [isTouch, setIsTouch] = useState<boolean>(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    setIsTouch(!mq.matches);
    const handler = () => setIsTouch(!mq.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  return isTouch;
}

export const ScrollProgressBar: React.FC = () => {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let rafId = 0;
    const updateBar = () => {
      rafId = 0;
      if (!barRef.current) return;
      const doc = document.documentElement;
      const scrollMax = doc.scrollHeight - window.innerHeight;
      const progress = scrollMax > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollMax)) : 0;
      barRef.current.style.transform = `scaleX(${progress})`;
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateBar);
      }
    };

    updateBar();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      ref={barRef}
      aria-hidden="true"
      style={{ transform: 'scaleX(0)' }}
      className="fixed top-0 left-0 right-0 h-[2px] bg-[#9CC3E8] origin-left z-50 pointer-events-none will-change-transform"
    />
  );
};

interface RevealProps {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}

export const Reveal: React.FC<RevealProps> = ({ children, delay = 0, className = '' }) => {
  const reduced = usePrefersReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  // Start shown in SSR & initial render; only hide below-the-fold items after client hydration
  const [state, setState] = useState<'shown' | 'hidden'>('shown');

  useEffect(() => {
    if (!ref.current || typeof IntersectionObserver === 'undefined') {
      setState('shown');
      return;
    }

    const rect = ref.current.getBoundingClientRect();
    if (rect.top <= window.innerHeight * 0.96) {
      setState('shown');
      return;
    }

    setState('hidden');
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setState('shown');
          observer.disconnect();
        }
      },
      { rootMargin: '0px 0px -36px 0px', threshold: 0.04 },
    );

    observer.observe(ref.current);
    // Safety fallback so content never remains stuck hidden
    const fallbackTimer = window.setTimeout(() => setState('shown'), 2200);
    return () => {
      observer.disconnect();
      window.clearTimeout(fallbackTimer);
    };
  }, [reduced]);

  return (
    <div
      ref={ref}
      data-reveal={state}
      style={
        delay > 0 && state === 'shown'
          ? { transitionDelay: `${Math.round(delay * 1000)}ms` }
          : undefined
      }
      className={`reveal-block ${className}`}
    >
      {children}
    </div>
  );
};

interface MaskedHeadlineProps {
  lines: string[];
  className?: string;
  as?: 'h1' | 'h2' | 'h3';
  delay?: number;
}

export const MaskedHeadline: React.FC<MaskedHeadlineProps> = ({
  lines,
  className = '',
  as = 'h1',
  delay = 0,
}) => {
  const Tag = as;
  const reduced = usePrefersReducedMotion();
  const [lineState, setLineState] = useState<'visible' | 'waiting'>('visible');
  const fullSentence = lines.join(' ').replace(/\s+/g, ' ').trim();

  // Animate lines upward cleanly after hydration without hiding static HTML
  useEffect(() => {
    if (reduced) {
      setLineState('visible');
      return;
    }
    setLineState('waiting');
    let raf2 = 0;
    const raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        setLineState('visible');
      });
    });
    const safety = window.setTimeout(() => setLineState('visible'), 450);
    return () => {
      window.cancelAnimationFrame(raf1);
      if (raf2) window.cancelAnimationFrame(raf2);
      window.clearTimeout(safety);
    };
  }, [reduced, fullSentence]);

  return (
    <Tag aria-label={fullSentence} className={className}>
      {lines.map((line, i) => (
        <span key={i} aria-hidden="true" className="block overflow-hidden py-[0.04em]">
          <span
            data-line-state={lineState}
            style={{
              transitionDelay:
                lineState === 'visible' && !reduced
                  ? `${Math.round((delay + i * 0.09) * 1000)}ms`
                  : '0ms',
            }}
            className="masked-line-inner block"
          >
            {line}
            {i < lines.length - 1 ? ' ' : ''}
          </span>
        </span>
      ))}
    </Tag>
  );
};

interface CountUpNumberProps {
  value: number;
  prefix?: string;
  suffix?: string;
  padZero?: boolean;
  localeFormat?: boolean;
  durationMs?: number;
  className?: string;
}

export const CountUpNumber: React.FC<CountUpNumberProps> = ({
  value,
  prefix = '',
  suffix = '',
  padZero = false,
  localeFormat = false,
  durationMs = 700,
  className = '',
}) => {
  const reduced = usePrefersReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const [displayValue, setDisplayValue] = useState<number>(value);
  const hasAnimatedRef = useRef(false);

  useEffect(() => {
    if (reduced || typeof IntersectionObserver === 'undefined' || !ref.current) {
      setDisplayValue(value);
      return;
    }

    let rafId = 0;
    const startCount = () => {
      if (hasAnimatedRef.current) return;
      hasAnimatedRef.current = true;
      const startTime = performance.now();

      const tick = (now: number) => {
        const elapsed = now - startTime;
        const t = Math.min(1, elapsed / durationMs);
        // cubic-bezier(0.22, 1, 0.36, 1)-like easeOutQuint approximation
        const eased = 1 - Math.pow(1 - t, 3.6);
        setDisplayValue(Math.round(eased * value));
        if (t < 1) {
          rafId = window.requestAnimationFrame(tick);
        } else {
          setDisplayValue(value);
        }
      };

      setDisplayValue(0);
      rafId = window.requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          startCount();
          observer.disconnect();
        }
      },
      { threshold: 0.2 },
    );

    observer.observe(ref.current);
    return () => {
      observer.disconnect();
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [value, durationMs, reduced]);

  const formatted = padZero
    ? String(displayValue).padStart(2, '0')
    : localeFormat
    ? displayValue.toLocaleString()
    : String(displayValue);

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
};

interface ImageMaskRevealProps {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}

export const ImageMaskReveal: React.FC<ImageMaskRevealProps> = ({
  children,
  delay = 0,
  className = '',
}) => {
  const reduced = usePrefersReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const [maskState, setMaskState] = useState<'shown' | 'hidden'>('shown');

  useEffect(() => {
    if (reduced || !ref.current || typeof IntersectionObserver === 'undefined') {
      setMaskState('shown');
      return;
    }

    const rect = ref.current.getBoundingClientRect();
    if (rect.top <= window.innerHeight * 0.92) {
      setMaskState('hidden');
      const raf = window.requestAnimationFrame(() => setMaskState('shown'));
      return () => window.cancelAnimationFrame(raf);
    }

    setMaskState('hidden');
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setMaskState('shown');
          observer.disconnect();
        }
      },
      { rootMargin: '0px 0px -30px 0px', threshold: 0.06 },
    );
    observer.observe(ref.current);
    const safety = window.setTimeout(() => setMaskState('shown'), 2400);
    return () => {
      observer.disconnect();
      window.clearTimeout(safety);
    };
  }, [reduced]);

  return (
    <div
      ref={ref}
      data-mask={maskState}
      style={
        delay > 0 && maskState === 'shown'
          ? { transitionDelay: `${Math.round(delay * 1000)}ms` }
          : undefined
      }
      className={`image-mask-wrap overflow-hidden ${className}`}
    >
      <div className="image-mask-inner w-full h-full">{children}</div>
    </div>
  );
};

interface Ripple {
  id: number;
  x: number;
  y: number;
}

interface StudioButtonProps {
  children: React.ReactNode;
  to?: string;
  href?: string;
  onClick?: (e: React.MouseEvent) => void;
  type?: 'button' | 'submit';
  disabled?: boolean;
  variant?: 'primary-light' | 'primary-navy' | 'outline-light' | 'outline-navy';
  magnetic?: boolean;
  className?: string;
}

export const StudioButton: React.FC<StudioButtonProps> = ({
  children,
  to,
  href,
  onClick,
  type = 'button',
  disabled = false,
  variant = 'primary-navy',
  magnetic = false,
  className = '',
}) => {
  const btnRef = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();
  const isTouch = useIsTouchDevice();
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [ripples, setRipples] = useState<Ripple[]>([]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!magnetic || reduced || isTouch || !btnRef.current) return;
    const rect = btnRef.current.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.16;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.16;
    setOffset({ x: dx, y: dy });
  };

  const handleMouseLeave = () => {
    if (offset.x !== 0 || offset.y !== 0) {
      setOffset({ x: 0, y: 0 });
    }
  };

  const triggerRipple = (e: React.PointerEvent<HTMLElement>) => {
    if (reduced || disabled) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX ? e.clientX - rect.left : rect.width / 2;
    const y = e.clientY ? e.clientY - rect.top : rect.height / 2;
    const id = Date.now() + Math.random();
    setRipples((prev) => [...prev.slice(-2), { id, x, y }]);
    window.setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== id));
    }, 580);
  };

  const baseStyles =
    'relative overflow-hidden inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-3 rounded-[10px] text-sm font-semibold whitespace-nowrap shrink-0 transition-transform duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.97] cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed';

  const variantStyles = {
    'primary-light':
      'bg-white text-[#07152B] btn-sweep btn-sweep-light hover:text-[#07152B]',
    'primary-navy':
      'bg-[#0B1F3A] text-white btn-sweep btn-sweep-navy hover:text-white',
    'outline-light':
      'border border-white/30 text-white hover:border-[#9CC3E8] hover:text-[#9CC3E8]',
    'outline-navy':
      'border border-[#E3E9F2] text-[#0B1F3A] bg-white hover:border-[#0B1F3A]',
  }[variant];

  const innerContent = (
    <>
      {ripples.map((r) => (
        <span
          key={r.id}
          aria-hidden="true"
          style={{ left: `${r.x}px`, top: `${r.y}px` }}
          className="btn-ripple-wave"
        />
      ))}
      <span className="relative z-10 inline-flex items-center gap-2">{children}</span>
    </>
  );

  return (
    <div
      ref={btnRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={
        magnetic && (offset.x !== 0 || offset.y !== 0)
          ? { transform: `translate3d(${offset.x}px, ${offset.y}px, 0)` }
          : undefined
      }
      className={`inline-block transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        className.includes('w-full') ? 'w-full' : ''
      }`}
    >
      {to ? (
        <InstantLink
          to={to}
          onPointerDown={triggerRipple}
          onClick={onClick}
          className={`${baseStyles} ${variantStyles} ${className}`}
        >
          {innerContent}
        </InstantLink>
      ) : href ? (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          onPointerDown={triggerRipple}
          onClick={onClick}
          className={`${baseStyles} ${variantStyles} ${className}`}
        >
          {innerContent}
        </a>
      ) : (
        <button
          type={type}
          disabled={disabled}
          onPointerDown={triggerRipple}
          onClick={onClick}
          className={`${baseStyles} ${variantStyles} ${className}`}
        >
          {innerContent}
        </button>
      )}
    </div>
  );
};

interface ResponsiveImageProps {
  src: string;
  alt: string;
  aspectClass?: string;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
  revealMask?: boolean;
  width?: number;
  height?: number;
}

export const ResponsiveImage: React.FC<ResponsiveImageProps> = ({
  src,
  alt,
  aspectClass = 'aspect-[4/3]',
  className = '',
  imgClassName = '',
  priority = false,
  revealMask = false,
  width,
  height,
}) => {
  const [failed, setFailed] = useState(false);
  const attrs = getResponsiveImageAttrs(src, width || 960, height || 717);

  const inner = (
    <div className={`relative overflow-hidden bg-[#F6F8FB] ${aspectClass} ${className}`}>
      {!failed && src ? (
        <img
          src={attrs.src}
          srcSet={attrs.srcSet}
          sizes={attrs.sizes}
          width={width || attrs.width}
          height={height || attrs.height}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          decoding={priority ? 'sync' : 'async'}
          fetchPriority={priority ? 'high' : undefined}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className={`w-full h-full object-cover ${imgClassName}`}
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-[#F6F8FB] border border-[#E3E9F2]">
          <span className="font-display text-lg text-[#0B1F3A]">{alt}</span>
          <span className="text-xs text-[#5B6B82] mt-1">Image placeholder</span>
        </div>
      )}
    </div>
  );

  if (revealMask) {
    return <ImageMaskReveal>{inner}</ImageMaskReveal>;
  }
  return inner;
};

export const CustomCursor: React.FC = () => {
  const isTouch = useIsTouchDevice();
  const reduced = usePrefersReducedMotion();
  const cursorRef = useRef<HTMLDivElement>(null);
  const targetRef = useRef({ x: -120, y: -120 });
  const currentRef = useRef({ x: -120, y: -120 });
  const [mode, setMode] = useState<'default' | 'pointer' | 'view'>('default');
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (isTouch || reduced) return;

    let rafId = 0;
    const loop = () => {
      const curr = currentRef.current;
      const target = targetRef.current;
      curr.x += (target.x - curr.x) * 0.24;
      curr.y += (target.y - curr.y) * 0.24;
      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${curr.x}px, ${curr.y}px, 0)`;
      }
      if (Math.abs(target.x - curr.x) > 0.2 || Math.abs(target.y - curr.y) > 0.2) {
        rafId = window.requestAnimationFrame(loop);
      } else {
        rafId = 0;
      }
    };

    const onMove = (e: MouseEvent) => {
      targetRef.current = { x: e.clientX, y: e.clientY };
      if (!visible) {
        currentRef.current = { x: e.clientX, y: e.clientY };
        setVisible(true);
      }
      if (!rafId) {
        rafId = window.requestAnimationFrame(loop);
      }

      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (target.closest('[data-cursor="view"]')) {
        setMode('view');
      } else if (target.closest('a, button, input, select, textarea, [role="button"]')) {
        setMode('pointer');
      } else {
        setMode('default');
      }
    };

    const onLeave = () => setVisible(false);

    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    return () => {
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [isTouch, reduced, visible]);

  if (isTouch || reduced || !visible) return null;

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      style={{ transform: `translate3d(${currentRef.current.x}px, ${currentRef.current.y}px, 0)` }}
      className="fixed top-0 left-0 pointer-events-none z-[70] will-change-transform"
    >
      {mode === 'view' ? (
        <div className="-translate-x-1/2 -translate-y-1/2 px-3 py-1.5 rounded-full bg-[#0B1F3A] text-white border border-[#9CC3E8]/50 text-[11px] font-semibold tracking-wide shadow-md transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]">
          View
        </div>
      ) : (
        <div
          className={`-translate-x-1/2 -translate-y-1/2 rounded-full border border-[#9CC3E8] transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            mode === 'pointer' ? 'w-7 h-7 bg-[#9CC3E8]/20' : 'w-3 h-3 bg-[#9CC3E8]/60'
          }`}
        />
      )}
    </div>
  );
};

// First-visit-per-session 'A' monogram stroke intro (never blocks SSR or repeat visits)
export const StudioIntroOverlay: React.FC = () => {
  const reduced = usePrefersReducedMotion();
  const [stage, setStage] = useState<'idle' | 'drawing' | 'exiting'>('idle');

  useEffect(() => {
    if (typeof window === 'undefined' || reduced) return;
    if (window.location.pathname.startsWith('/admin')) return;

    try {
      if (sessionStorage.getItem('awais_intro_seen') === '1') return;
      const conn = (navigator as Navigator & {
        connection?: { saveData?: boolean; effectiveType?: string };
      }).connection;
      if (conn?.saveData || conn?.effectiveType === '2g' || conn?.effectiveType === 'slow-2g') {
        sessionStorage.setItem('awais_intro_seen', '1');
        return;
      }
      sessionStorage.setItem('awais_intro_seen', '1');
    } catch {
      return;
    }

    setStage('drawing');
    const exitTimer = window.setTimeout(() => setStage('exiting'), 920);
    const doneTimer = window.setTimeout(() => setStage('idle'), 1420);
    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(doneTimer);
    };
  }, [reduced]);

  if (stage === 'idle') return null;

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-[80] bg-[#07152B] flex items-center justify-center transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        stage === 'exiting' ? '-translate-y-full opacity-0 pointer-events-none' : 'translate-y-0 opacity-100'
      }`}
    >
      <StudioLogo variant="dark-bg" size="xl" bare animateDraw />
    </div>
  );
};

// 0.5s navy wipe-up route transition with centered 'A' monogram
export const RouteTransitionCurtain: React.FC<{ activeKey: string }> = ({ activeKey }) => {
  const reduced = usePrefersReducedMotion();
  const isFirstRender = useRef(true);
  const [phase, setPhase] = useState<'idle' | 'wiping'>('idle');

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    if (reduced) return;

    setPhase('wiping');
    const timer = window.setTimeout(() => setPhase('idle'), 500);
    return () => window.clearTimeout(timer);
  }, [activeKey, reduced]);

  if (phase === 'idle') return null;

  return (
    <div
      aria-hidden="true"
      style={{
        animation: 'routeCurtainWipe 0.5s cubic-bezier(0.22, 1, 0.36, 1) forwards',
      }}
      className="fixed inset-0 z-[75] bg-[#07152B] flex items-center justify-center pointer-events-none"
    >
      <StudioLogo variant="dark-bg" size="lg" bare />
      <style>{`
        @keyframes routeCurtainWipe {
          0% { transform: translate3d(0, 100%, 0); opacity: 0.96; }
          35% { transform: translate3d(0, 0%, 0); opacity: 1; }
          100% { transform: translate3d(0, -100%, 0); opacity: 1; }
        }
      `}</style>
    </div>
  );
};
