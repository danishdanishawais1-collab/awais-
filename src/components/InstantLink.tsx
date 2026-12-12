import React, { startTransition, useEffect, useRef } from 'react';
import { Link, LinkProps, useNavigate } from 'react-router-dom';
import { prefetchRoute } from '../lib/routePrefetch';

interface InstantLinkProps extends LinkProps {
  prefetchOnVisible?: boolean;
}

export const InstantLink: React.FC<InstantLinkProps> = ({
  to,
  onClick,
  onMouseEnter,
  onTouchStart,
  onFocus,
  prefetchOnVisible = true,
  className = '',
  children,
  ...rest
}) => {
  const navigate = useNavigate();
  const elRef = useRef<HTMLAnchorElement | null>(null);
  const toStr = typeof to === 'string' ? to : `${to.pathname || '/'}${to.search || ''}`;

  useEffect(() => {
    if (!prefetchOnVisible || !elRef.current || typeof IntersectionObserver === 'undefined') {
      return;
    }
    // Skip aggressive viewport prefetching for /admin links
    if (toStr.startsWith('/admin')) return;

    const node = elRef.current;
    let idleHandle: number | null = null;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting) return;
        observer.disconnect();
        const w = window as Window & {
          requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
          cancelIdleCallback?: (id: number) => void;
        };
        if (w.requestIdleCallback) {
          idleHandle = w.requestIdleCallback(() => void prefetchRoute(toStr), { timeout: 1500 });
        } else {
          idleHandle = window.setTimeout(() => void prefetchRoute(toStr), 120);
        }
      },
      { rootMargin: '140px' },
    );
    observer.observe(node);

    return () => {
      observer.disconnect();
      if (idleHandle !== null) {
        const w = window as Window & { cancelIdleCallback?: (id: number) => void };
        if (w.cancelIdleCallback) {
          w.cancelIdleCallback(idleHandle);
        } else {
          window.clearTimeout(idleHandle);
        }
      }
    };
  }, [toStr, prefetchOnVisible]);

  const handlePrefetch = () => {
    void prefetchRoute(toStr);
  };

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (
      e.defaultPrevented ||
      e.button !== 0 ||
      rest.target === '_blank' ||
      e.metaKey ||
      e.altKey ||
      e.ctrlKey ||
      e.shiftKey
    ) {
      return;
    }
    e.preventDefault();
    startTransition(() => {
      navigate(to);
    });
  };

  return (
    <Link
      ref={elRef}
      to={to}
      onMouseEnter={(e) => {
        handlePrefetch();
        onMouseEnter?.(e);
      }}
      onTouchStart={(e) => {
        handlePrefetch();
        onTouchStart?.(e);
      }}
      onFocus={(e) => {
        handlePrefetch();
        onFocus?.(e);
      }}
      onClick={handleClick}
      className={`transition-transform duration-75 active:scale-[0.98] ${className}`}
      {...rest}
    >
      {children}
    </Link>
  );
};
