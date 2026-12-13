import React from 'react';
import { InstantLink } from './InstantLink';
import { Reveal } from './MotionPrimitives';
import { StudioLogo } from './StudioLogo';
import { useStudioData } from '../context/StudioDataContext';

export const Footer: React.FC = () => {
  const { settings } = useStudioData();
  const cleanWa = settings.whatsapp.replace(/[^0-9]/g, '');

  return (
    <footer className="bg-[#07152B] text-white border-t border-white/10 overflow-hidden">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 pt-16 pb-10 md:pt-20 md:pb-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-8 pb-12 border-b border-white/10">
          <div className="md:col-span-5 space-y-4">
            <InstantLink to="/" className="font-display text-2xl font-medium text-white inline-flex items-center gap-3">
              {settings.logoUrl ? (
                <img
                  src={settings.logoUrl}
                  alt={settings.studioName}
                  width={28}
                  height={28}
                  className="w-7 h-7 rounded-[6px] object-cover shrink-0"
                />
              ) : (
                <StudioLogo variant="dark-bg" size="md" interactive />
              )}
              <span>{settings.studioName || 'Awais Digital Studio'}</span>
            </InstantLink>
            <p className="text-sm text-[#9CC3E8]/85 max-w-sm leading-relaxed">
              Independent design and web development studio in Islamabad, Pakistan, crafting logos, brand systems, and websites for small businesses worldwide.
            </p>
            <p className="text-xs text-white/60">{settings.address}</p>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h2 className="font-sans text-xs font-semibold uppercase tracking-wider text-white/50">
              Studio
            </h2>
            <ul className="space-y-2 text-sm">
              <li>
                <InstantLink to="/services" className="editorial-link text-white/85 hover:text-white py-1">
                  Services
                </InstantLink>
              </li>
              <li>
                <InstantLink to="/work" className="editorial-link text-white/85 hover:text-white py-1">
                  Work
                </InstantLink>
              </li>
              <li>
                <InstantLink to="/pricing" className="editorial-link text-white/85 hover:text-white py-1">
                  Pricing
                </InstantLink>
              </li>
              <li>
                <InstantLink to="/process" className="editorial-link text-white/85 hover:text-white py-1">
                  Process
                </InstantLink>
              </li>
              <li>
                <InstantLink to="/about" className="editorial-link text-white/85 hover:text-white py-1">
                  About
                </InstantLink>
              </li>
              <li>
                <InstantLink to="/contact" className="editorial-link text-white/85 hover:text-white py-1">
                  Contact
                </InstantLink>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3">
            <h2 className="font-sans text-xs font-semibold uppercase tracking-wider text-white/50">
              Direct Contact
            </h2>
            <ul className="space-y-2.5 text-sm text-white/85">
              <li>
                <a href={`mailto:${settings.email}`} className="editorial-link hover:text-[#9CC3E8] py-1">
                  {settings.email}
                </a>
              </li>
              <li>
                <a
                  href={`https://wa.me/${cleanWa}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="editorial-link hover:text-[#9CC3E8] py-1"
                >
                  WhatsApp: {settings.phone}
                </a>
              </li>
              {settings.fiverrUrl && (
                <li>
                  <a
                    href={settings.fiverrUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="editorial-link hover:text-[#9CC3E8] py-1"
                  >
                    Fiverr Profile
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>

        {/* Rising Editorial Wordmark on Bottom Scroll */}
        <div className="pt-10 pb-8 border-b border-white/10 overflow-hidden">
          <Reveal>
            <p className="font-display text-[clamp(2rem,6.5vw,5.25rem)] leading-[0.98] tracking-tight text-white/95 select-none">
              {settings.studioName || 'Awais Digital Studio'}
            </p>
          </Reveal>
        </div>

        <div className="pt-7 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-white/60">
          <p>
            © {new Date().getFullYear()} {settings.studioName || 'Awais Digital Studio'}. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <InstantLink to="/privacy" className="hover:text-white transition-colors py-1">
              Privacy Policy
            </InstantLink>
            <InstantLink to="/terms" className="hover:text-white transition-colors py-1">
              Terms
            </InstantLink>
          </div>
        </div>
      </div>
    </footer>
  );
};
