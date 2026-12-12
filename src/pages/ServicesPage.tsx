import React from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { useStudioData } from '../context/StudioDataContext';
import { PageHead } from '../components/PageHead';
import {
  MaskedHeadline,
  Reveal,
  StudioButton,
  useIsTouchDevice,
  usePrefersReducedMotion,
} from '../components/MotionPrimitives';
import { STUDIO_TOOLS } from '../data/defaultContent';

export const ServicesPage: React.FC = () => {
  const { services, settings } = useStudioData();
  const isTouch = useIsTouchDevice();
  const reduced = usePrefersReducedMotion();
  const activeServices = services.filter((s) => s.active).sort((a, b) => a.order - b.order);

  const seo = settings.seoPages?.['/services'] || {
    title: 'Services | Awais Digital Studio',
    description:
      'Logo and brand identity design, custom websites, WordPress, online stores, and website care with clear timelines and starting prices.',
  };

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    provider: {
      '@type': 'LocalBusiness',
      name: settings.studioName,
    },
    areaServed: 'Worldwide',
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Design and Web Development Services',
      itemListElement: activeServices.map((s) => ({
        '@type': 'Offer',
        itemOffered: {
          '@type': 'Service',
          name: s.title,
          description: s.shortDesc,
        },
        price: s.startingPriceUSD,
        priceCurrency: 'USD',
      })),
    },
  };

  const enableStickyStack = !isTouch && !reduced;

  return (
    <>
      <PageHead title={seo.title} description={seo.description} jsonLd={jsonLd} />

      <section className="bg-white pt-32 pb-16 md:pt-40 md:pb-20 border-b border-[#E3E9F2]">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 space-y-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#5B6B82]">
            Services
          </p>
          <MaskedHeadline
            as="h1"
            lines={['Clear services built around', 'what small businesses actually need.']}
            className="font-display text-[clamp(2.2rem,4.5vw,3.75rem)] leading-[1.1] text-[#0B1F3A] max-w-3xl"
          />
          <Reveal delay={0.18}>
            <p className="text-base sm:text-lg text-[#5B6B82] max-w-2xl leading-relaxed">
              Every project includes what is listed below, a confirmed delivery window, and direct communication from start to handover.
            </p>
          </Reveal>
        </div>
      </section>

      {/* Quiet Tools Marquee Strip */}
      <section aria-label="Tools used" className="bg-[#F6F8FB] border-b border-[#E3E9F2] py-5 overflow-hidden">
        <div className="marquee-wrap">
          <div className="marquee-track flex items-center gap-10 text-xs font-semibold uppercase tracking-wider text-[#5B6B82]">
            {[...STUDIO_TOOLS, ...STUDIO_TOOLS].map((tool, i) => (
              <span key={i} className="whitespace-nowrap flex items-center gap-10">
                <span>{tool}</span>
                <span aria-hidden="true" className="text-[#9CC3E8]">·</span>
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Services List — Sticky Stacked Cards on Desktop, Clean Fade-Up List on Mobile */}
      <section className="bg-[#F6F8FB] py-20 md:py-28">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 space-y-8">
          {activeServices.map((srv, idx) => {
            const pkrEstimate = Math.round(srv.startingPriceUSD * (settings.exchangeRatePKR || 280));
            return (
              <div
                key={srv.id}
                style={
                  enableStickyStack
                    ? { top: `${88 + idx * 14}px`, zIndex: idx + 1 }
                    : undefined
                }
                className={enableStickyStack ? 'lg:sticky' : ''}
              >
                <Reveal delay={enableStickyStack ? 0 : idx * 0.05}>
                  <article className="bg-white border border-[#E3E9F2] rounded-[12px] p-7 sm:p-10 shadow-sm">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
                      <div className="lg:col-span-5 space-y-4">
                        <div className="flex items-center gap-2.5 text-xs text-[#5B6B82]">
                          <span className="tabular-nums font-semibold text-[#0B1F3A]">
                            0{idx + 1}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{srv.category}</span>
                        </div>

                        <h2 className="font-display text-2xl sm:text-3xl text-[#0B1F3A] leading-snug">
                          {srv.title}
                        </h2>

                        <p className="text-sm sm:text-base text-[#5B6B82] leading-relaxed">
                          {srv.fullDesc || srv.shortDesc}
                        </p>
                      </div>

                      <div className="lg:col-span-4 space-y-3">
                        <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-[#5B6B82]">
                          What is included
                        </h3>
                        <ul className="space-y-2.5">
                          {srv.features.map((feat, fIdx) => (
                            <li
                              key={fIdx}
                              className="flex items-start gap-2.5 text-sm text-[#0B1F3A]"
                            >
                              <Check className="w-4 h-4 text-[#0B1F3A] shrink-0 mt-0.5" />
                              <span>{feat}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="lg:col-span-3 lg:border-l lg:border-[#E3E9F2] lg:pl-8 space-y-5">
                        <div>
                          <p className="text-xs text-[#5B6B82]">Delivery time</p>
                          <p className="text-base font-semibold text-[#0B1F3A] mt-0.5">
                            {srv.timeline}
                          </p>
                        </div>

                        <div>
                          <p className="text-xs text-[#5B6B82]">Starting price</p>
                          <p className="text-2xl font-display text-[#0B1F3A] tabular-nums mt-0.5">
                            ${srv.startingPriceUSD}
                          </p>
                          <p className="text-xs text-[#5B6B82] tabular-nums">
                            Approx. PKR {pkrEstimate.toLocaleString()}
                          </p>
                        </div>

                        <StudioButton
                          to={`/contact?service=${encodeURIComponent(srv.title)}`}
                          variant="primary-navy"
                          className="w-full"
                        >
                          Request a quote
                          <ArrowRight className="w-4 h-4" />
                        </StudioButton>
                      </div>
                    </div>
                  </article>
                </Reveal>
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
};
