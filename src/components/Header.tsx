import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { AnimatePresence, m } from 'framer-motion';
import { InstantLink } from './InstantLink';
import { StudioLogo } from './StudioLogo';
import { EDITORIAL_EASE } from './MotionPrimitives';
import { useStudioData } from '../context/StudioDataContext';

const NAV_LINKS = [
  { label: 'Services', to: '/services' },
  { label: 'Work', to: '/work' },
  { label: 'Pricing', to: '/pricing' },
  { label: 'Process', to: '/process' },
  { label: 'About', to: '/about' },
  { label: 'Contact', to: '/contact' },
];

export const Header: React.FC = () => {
  const { settings } = useStudioData();
  const { pathname } = useLocation();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);

  const isHomeHero = pathname === '/';

  // Close mobile menu on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  // Lock body scroll while mobile menu is open
  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  // Hide on scroll down, return on scroll up, update background and size after 40px
  useEffect(() => {
    let lastY = window.scrollY;
    let ticking = false;

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        const y = window.scrollY;
        setScrolled(y > 40);
        if (y > 120 && y > lastY + 8 && !mobileOpen) {
          setHidden(true);
        } else if (y < lastY - 6 || y <= 80) {
          setHidden(false);
        }
        lastY = y;
        ticking = false;
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [mobileOpen]);

  const overDarkHero = isHomeHero && !scrolled && !mobileOpen;

  return (
    <>
      <header
        style={{
          transform: hidden ? 'translate3d(0, -100%, 0)' : 'translate3d(0, 0, 0)',
          paddingTop: 'env(safe-area-inset-top)',
        }}
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          overDarkHero
            ? 'bg-transparent text-white border-b border-white/10'
            : scrolled
            ? 'bg-white/95 backdrop-blur-md text-[#0B1F3A] border-b border-[#E3E9F2]'
            : 'bg-white text-[#0B1F3A] border-b border-[#E3E9F2]'
        }`}
      >
        <div
          className={`max-w-[1200px] mx-auto px-5 sm:px-8 flex items-center justify-between gap-8 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            scrolled ? 'h-16' : 'h-20'
          }`}
        >
          {/* Zone 1: Single-letter 'A' SVG Monogram + Wordmark */}
          <InstantLink
            to="/"
            className="font-display text-lg sm:text-xl font-semibold tracking-tight whitespace-nowrap shrink-0 flex items-center gap-2.5 min-h-[44px]"
          >
            {settings.logoUrl ? (
              <img
                src={settings.logoUrl}
                alt={settings.studioName}
                width={28}
                height={28}
                className={`rounded-[6px] object-cover shrink-0 transition-all duration-300 ${
                  scrolled ? 'w-6 h-6' : 'w-7 h-7'
                }`}
              />
            ) : (
              <StudioLogo
                variant={overDarkHero ? 'dark-bg' : 'light-bg'}
                size={scrolled ? 'sm' : 'md'}
                interactive
              />
            )}
            <span>{settings.studioName || 'Awais Digital Studio'}</span>
          </InstantLink>

          {/* Zone 2: Navigation Links */}
          <nav
            aria-label="Primary"
            className="hidden lg:flex items-center gap-7 text-sm font-medium"
          >
            {NAV_LINKS.map((item) => {
              const active =
                pathname === item.to || (item.to === '/work' && pathname.startsWith('/work/'));
              return (
                <InstantLink
                  key={item.to}
                  to={item.to}
                  className={`editorial-link py-2 whitespace-nowrap shrink-0 transition-colors ${
                    overDarkHero
                      ? active
                        ? 'text-[#9CC3E8]'
                        : 'text-white/85 hover:text-white'
                      : active
                      ? 'text-[#0B1F3A] font-semibold'
                      : 'text-[#5B6B82] hover:text-[#0B1F3A]'
                  }`}
                >
                  {item.label}
                </InstantLink>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary CTA + Mobile Toggle */}
          <div className="flex items-center gap-3 shrink-0">
            <InstantLink
              to="/contact"
              className={`hidden sm:inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 rounded-[8px] text-sm font-semibold whitespace-nowrap shrink-0 btn-sweep transition-transform duration-150 active:scale-[0.97] ${
                overDarkHero
                  ? 'bg-white text-[#07152B] btn-sweep-light'
                  : 'bg-[#0B1F3A] text-white btn-sweep-navy'
              }`}
            >
              Start a project
            </InstantLink>

            <button
              type="button"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((prev) => !prev)}
              className={`lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-[8px] border transition-all duration-150 active:scale-[0.95] cursor-pointer ${
                overDarkHero
                  ? 'border-white/20 text-white hover:bg-white/10'
                  : 'border-[#E3E9F2] text-[#0B1F3A] hover:bg-[#F6F8FB]'
              }`}
            >
              <span className="relative w-5 h-4 flex flex-col justify-between">
                <span
                  className={`block h-[1.5px] w-full bg-current transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    mobileOpen ? 'translate-y-[7px] rotate-45' : ''
                  }`}
                />
                <span
                  className={`block h-[1.5px] w-full bg-current transition-opacity duration-200 ${
                    mobileOpen ? 'opacity-0' : 'opacity-100'
                  }`}
                />
                <span
                  className={`block h-[1.5px] w-full bg-current transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    mobileOpen ? '-translate-y-[7px] -rotate-45' : ''
                  }`}
                />
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Fullscreen Animated Mobile Navigation Overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <m.div
            key="mobile-nav-overlay"
            initial={{ opacity: 0, y: '-3%' }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: '-3%' }}
            transition={{ duration: 0.45, ease: EDITORIAL_EASE }}
            className="fixed inset-0 z-30 bg-[#07152B] text-white flex flex-col justify-between pt-24 pb-10 px-6 overflow-y-auto lg:hidden"
          >
            <nav aria-label="Mobile" className="flex flex-col gap-2">
              {NAV_LINKS.map((item, idx) => (
                <m.div
                  key={item.to}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.45,
                    delay: 0.08 + idx * 0.05,
                    ease: EDITORIAL_EASE,
                  }}
                >
                  <InstantLink
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center justify-between py-3.5 min-h-[48px] border-b border-white/10 font-display text-2xl ${
                      pathname === item.to ? 'text-[#9CC3E8]' : 'text-white'
                    }`}
                  >
                    <span>{item.label}</span>
                    <span className="text-sm font-sans text-white/40 tabular-nums">
                      0{idx + 1}
                    </span>
                  </InstantLink>
                </m.div>
              ))}
            </nav>

            <m.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.38, ease: EDITORIAL_EASE }}
              className="pt-8 space-y-4"
            >
              <InstantLink
                to="/contact"
                onClick={() => setMobileOpen(false)}
                className="w-full min-h-[48px] inline-flex items-center justify-center rounded-[10px] bg-white text-[#07152B] font-semibold text-base"
              >
                Start a project
              </InstantLink>
              <div className="flex flex-col gap-1 text-sm text-[#9CC3E8]/90">
                <a href={`mailto:${settings.email}`} className="py-1">
                  {settings.email}
                </a>
                <span>{settings.address}</span>
              </div>
            </m.div>
          </m.div>
        )}
      </AnimatePresence>
    </>
  );
};
