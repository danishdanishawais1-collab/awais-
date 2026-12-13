import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Plus } from 'lucide-react';
import { AnimatePresence, m } from 'framer-motion';
import { useStudioData } from '../context/StudioDataContext';
import { PageHead } from '../components/PageHead';
import { loadGsapStack } from '../lib/motionEngine';
import {
  CountUpNumber,
  EDITORIAL_EASE,
  MaskedHeadline,
  Reveal,
  StudioButton,
  usePrefersReducedMotion,
} from '../components/MotionPrimitives';

export const PricingPage: React.FC = () => {
  const { packages, faqs, settings } = useStudioData();
  const reduced = usePrefersReducedMotion();
  const [openFaqId, setOpenFaqId] = useState<string | null>(faqs[0]?.id || null);
  const packagesGridRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);

  const sortedPackages = [...packages].sort((a, b) => (a.order ?? 0) - (b.order ?? 0)).slice(0, 3);
  const sortedFaqs = [...faqs].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  const seo = settings.seoPages?.['/pricing'] || {
    title: 'Pricing | Awais Digital Studio',
    description:
      'Three straightforward project packages starting at $450 USD with clear deliverables and timelines.',
  };

  // Mobile sticky-card stacking (< 1024px), cleanly disabled on desktop & reduced-motion
  useEffect(() => {
    if (reduced || !packagesGridRef.current) return;

    let cancelled = false;
    let revertMm: (() => void) | null = null;

    const initMobileStack = async () => {
      try {
        const { gsap } = await loadGsapStack();
        if (cancelled || !packagesGridRef.current) return;

        const mm = gsap.matchMedia();
        mm.add('(max-width: 1023px) and (prefers-reduced-motion: no-preference)', () => {
          const cards = cardRefs.current.filter(Boolean) as HTMLDivElement[];
          cards.forEach((card, index) => {
            const nextCard = cards[index + 1];
            const innerArticle = card.querySelector('.pricing-card-hover');
            if (!nextCard || !innerArticle) return;

            gsap.to(innerArticle, {
              scale: 0.94,
              opacity: 0.72,
              y: -14,
              ease: 'none',
              scrollTrigger: {
                trigger: nextCard,
                start: 'top 76%',
                end: 'top 20%',
                scrub: 0.5,
                invalidateOnRefresh: true,
              },
            });
          });
        });

        revertMm = () => mm.revert();
      } catch {
        // Fallback safely
      }
    };

    void initMobileStack();

    return () => {
      cancelled = true;
      revertMm?.();
    };
  }, [reduced, sortedPackages.length]);

  return (
    <>
      <PageHead title={seo.title} description={seo.description} />

      <section className="bg-white pt-32 pb-16 md:pt-40 md:pb-20 border-b border-[#E3E9F2]">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 space-y-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#5B6B82]">
            Pricing
          </p>
          <MaskedHeadline
            as="h1"
            lines={['Three clear packages.', 'Fixed scope, no surprises.']}
            className="font-display text-[clamp(2.2rem,4.5vw,3.75rem)] leading-[1.1] text-[#0B1F3A] max-w-3xl"
          />
          <p className="text-base sm:text-lg text-[#5B6B82] max-w-2xl leading-relaxed">
            Every package is priced upfront in USD with an approximate Pakistani Rupee equivalent below. Need a logo on its own? Logo work starts at $250.
          </p>
        </div>
      </section>

      {/* The 3 Packages: Left-to-right 120ms stagger on desktop, sticky stack on mobile */}
      <section className="bg-[#F6F8FB] py-20 md:py-28 border-b border-[#E3E9F2]">
        <div
          ref={packagesGridRef}
          className="max-w-[1200px] mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch"
        >
          {sortedPackages.map((pkg, idx) => {
            const pkr = pkg.pricePKR || Math.round(pkg.priceUSD * (settings.exchangeRatePKR || 280));
            const isHighlighted = Boolean(pkg.popular);

            return (
              <div
                key={pkg.id}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                style={
                  !reduced
                    ? ({ top: `${84 + idx * 14}px`, zIndex: idx + 1 } as React.CSSProperties)
                    : undefined
                }
                className={`${!reduced ? 'max-lg:sticky' : ''} h-full`}
              >
                <Reveal delay={idx * 0.12} className="h-full">
                  <article
                    className={`pricing-card-hover h-full flex flex-col justify-between rounded-[12px] p-8 sm:p-9 border transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] origin-top will-change-transform ${
                      isHighlighted
                        ? 'bg-[#0B1F3A] text-white border-[#9CC3E8]/70 shadow-[0_20px_42px_-16px_rgba(11,31,58,0.45)] lg:-translate-y-3 lg:hover:-translate-y-4'
                        : 'bg-white text-[#0B1F3A] border-[#E3E9F2] lg:hover:-translate-y-1.5 hover:shadow-[0_18px_34px_-14px_rgba(11,31,58,0.12)]'
                    }`}
                  >
                    <div className="space-y-6">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <h2
                            className={`font-display text-2xl ${
                              isHighlighted ? 'text-white' : 'text-[#0B1F3A]'
                            }`}
                          >
                            {pkg.name}
                          </h2>
                          {isHighlighted && (
                            <span className="text-xs font-medium text-[#9CC3E8]">
                              Most chosen
                            </span>
                          )}
                        </div>
                        <p
                          className={`text-sm leading-relaxed ${
                            isHighlighted ? 'text-white/80' : 'text-[#5B6B82]'
                          }`}
                        >
                          {pkg.summary}
                        </p>
                      </div>

                      <div
                        className={`pb-6 border-b ${
                          isHighlighted ? 'border-white/15' : 'border-[#E3E9F2]'
                        }`}
                      >
                        <div className="font-display text-4xl tabular-nums">
                          <CountUpNumber
                            value={pkg.priceUSD}
                            prefix="$"
                            localeFormat
                            durationMs={720}
                          />
                        </div>
                        <div
                          className={`text-xs tabular-nums mt-1 ${
                            isHighlighted ? 'text-[#9CC3E8]/80' : 'text-[#5B6B82]'
                          }`}
                        >
                          Approx. PKR{' '}
                          <CountUpNumber value={pkr} localeFormat durationMs={760} />
                        </div>
                        <div
                          className={`mt-4 flex items-center gap-3 text-xs ${
                            isHighlighted ? 'text-white/75' : 'text-[#5B6B82]'
                          }`}
                        >
                          <span>Timeline: {pkg.timeline}</span>
                          <span aria-hidden="true">·</span>
                          <span>{pkg.revisions}</span>
                        </div>
                      </div>

                      <ul className="space-y-3">
                        {pkg.deliverables.map((item, dIdx) => (
                          <li key={dIdx} className="flex items-start gap-2.5 text-sm">
                            <svg
                              viewBox="0 0 20 20"
                              fill="none"
                              aria-hidden="true"
                              className={`w-4 h-4 shrink-0 mt-0.5 ${
                                isHighlighted ? 'text-[#9CC3E8]' : 'text-[#0B1F3A]'
                              }`}
                            >
                              <path
                                d="M4 10.5L8.2 14.5L16 6.5"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                style={{ animationDelay: `${dIdx * 45}ms` }}
                                className="pricing-check-path"
                              />
                            </svg>
                            <span className={isHighlighted ? 'text-white/90' : 'text-[#0B1F3A]'}>
                              {item}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="pt-8">
                      <StudioButton
                        to={`/contact?service=${encodeURIComponent(pkg.name)}`}
                        variant={isHighlighted ? 'primary-light' : 'outline-navy'}
                        className="w-full"
                      >
                        Choose {pkg.name}
                        <ArrowRight className="w-4 h-4" />
                      </StudioButton>
                    </div>
                  </article>
                </Reveal>
              </div>
            );
          })}
        </div>
      </section>

      {/* Smooth Height FAQ Accordion */}
      <section className="bg-white py-20 md:py-28">
        <div className="max-w-[820px] mx-auto px-5 sm:px-8 space-y-12">
          <Reveal>
            <div className="space-y-2">
              <h2 className="font-display text-3xl text-[#0B1F3A]">Common questions</h2>
              <p className="text-sm sm:text-base text-[#5B6B82]">
                Straight answers about payments, files, and timelines.
              </p>
            </div>
          </Reveal>

          <div className="divide-y divide-[#E3E9F2] border-t border-b border-[#E3E9F2]">
            {sortedFaqs.map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <div key={faq.id}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                    className="w-full py-5 min-h-[56px] flex items-center justify-between gap-4 text-left cursor-pointer transition-opacity duration-150 active:opacity-80"
                  >
                    <span className="font-medium text-base text-[#0B1F3A]">{faq.question}</span>
                    <Plus
                      className={`w-5 h-5 text-[#5B6B82] shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        isOpen ? 'rotate-45 text-[#0B1F3A]' : ''
                      }`}
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <m.div
                        key="faq-body"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.36, ease: EDITORIAL_EASE }}
                        className="overflow-hidden"
                      >
                        <p className="pb-6 text-sm sm:text-base text-[#5B6B82] leading-relaxed max-w-2xl">
                          {faq.answer}
                        </p>
                      </m.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>

          <div className="pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <p className="text-sm sm:text-base text-[#5B6B82]">
              Have something specific in mind? Ask for a tailored quote.
            </p>
            <StudioButton to="/contact" variant="primary-navy" magnetic>
              Contact Awais Digital Studio
              <ArrowRight className="w-4 h-4" />
            </StudioButton>
          </div>
        </div>
      </section>
    </>
  );
};
