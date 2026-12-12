import React, { useEffect, useRef, useState } from 'react';
import { InstantLink } from './InstantLink';
import { getResponsiveImageAttrs } from '../lib/imageAttrs';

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
    return () => {
      window.removeEventListener('scroll', onScroll);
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
  // Start visible for SSR & instant first paint; only animate if positioned below viewport on client
  const [state, setState] = useState<'shown' | 'hidden'>('shown');

  useEffect(() => {
    if (reduced || !ref.current || typeof IntersectionObserver === 'undefined') {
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
      { rootMargin: '0px 0px -32px 0px', threshold: 0.05 },
    );

    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [reduced]);

  return (
    <div
      ref={ref}
      data-reveal={state}
      style={delay > 0 && state === 'hidden' ? undefined : delay > 0 ? { transitionDelay: `${Math.round(delay * 1000)}ms` } : undefined}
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
}) => {
  const Tag = as;

  return (
    <Tag className={className}>
      {lines.map((line, i) => (
        <span key={i} className="block">
          {line}
        </span>
      ))}
    </Tag>
  );
};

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

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!magnetic || reduced || isTouch || !btnRef.current) return;
    const rect = btnRef.current.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.14;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.14;
    setOffset({ x: dx, y: dy });
  };

  const handleMouseLeave = () => {
    if (offset.x !== 0 || offset.y !== 0) {
      setOffset({ x: 0, y: 0 });
    }
  };

  const baseStyles =
    'relative inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-3 rounded-[10px] text-sm font-semibold whitespace-nowrap shrink-0 transition-transform duration-75 active:scale-[0.97] cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed';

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
    <span className="relative z-10 inline-flex items-center gap-2">{children}</span>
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
      className="inline-block transition-transform duration-300"
    >
      {to ? (
        <InstantLink
          to={to}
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
          onClick={onClick}
          className={`${baseStyles} ${variantStyles} ${className}`}
        >
          {innerContent}
        </a>
      ) : (
        <button
          type={type}
          disabled={disabled}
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
  width,
  height,
}) => {
  const [failed, setFailed] = useState(false);
  const attrs = getResponsiveImageAttrs(src, width || 960, height || 717);

  return (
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
};

export const CustomCursor: React.FC = () => {
  const isTouch = useIsTouchDevice();
  const reduced = usePrefersReducedMotion();
  const [pos, setPos] = useState({ x: -100, y: -100 });
  const [mode, setMode] = useState<'default' | 'pointer' | 'view'>('default');
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (isTouch || reduced) return;

    const onMove = (e: MouseEvent) => {
      setPos({ x: e.clientX, y: e.clientY });
      setVisible(true);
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
    };
  }, [isTouch, reduced]);

  if (isTouch || reduced || !visible) return null;

  return (
    <div
      aria-hidden="true"
      style={{
        transform: `translate3d(${pos.x}px, ${pos.y}px, 0)`,
      }}
      className="fixed top-0 left-0 pointer-events-none z-[70] transition-transform duration-75 ease-out"
    >
      {mode === 'view' ? (
        <div className="-translate-x-1/2 -translate-y-1/2 px-3 py-1.5 rounded-full bg-[#0B1F3A] text-white text-[11px] font-semibold tracking-wide shadow-md">
          View
        </div>
      ) : (
        <div
          className={`-translate-x-1/2 -translate-y-1/2 rounded-full border border-[#9CC3E8] transition-all duration-150 ${
            mode === 'pointer' ? 'w-7 h-7 bg-[#9CC3E8]/20' : 'w-3 h-3 bg-[#9CC3E8]/60'
          }`}
        />
      )}
    </div>
  );
};
