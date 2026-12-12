import React, { useState } from 'react';
import { ArrowRight, Check, Plus } from 'lucide-react';
import { useStudioData } from '../context/StudioDataContext';
import { PageHead } from '../components/PageHead';
import {
  MaskedHeadline,
  Reveal,
  StudioButton,
} from '../components/MotionPrimitives';

export const PricingPage: React.FC = () => {
  const { packages, faqs, settings } = useStudioData();
  const [openFaqId, setOpenFaqId] = useState<string | null>(faqs[0]?.id || null);

  const sortedPackages = [...packages].sort((a, b) => (a.order ?? 0) - (b.order ?? 0)).slice(0, 3);
  const sortedFaqs = [...faqs].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  const seo = settings.seoPages?.['/pricing'] || {
    title: 'Pricing | Awais Digital Studio',
    description:
      'Three straightforward project packages starting at $450 USD with clear deliverables and timelines.',
  };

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

      {/* The 3 Packages */}
      <section className="bg-[#F6F8FB] py-20 md:py-28 border-b border-[#E3E9F2]">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch">
          {sortedPackages.map((pkg, idx) => {
            const pkr = pkg.pricePKR || Math.round(pkg.priceUSD * (settings.exchangeRatePKR || 280));
            const isHighlighted = Boolean(pkg.popular);

            return (
              <Reveal key={pkg.id} delay={idx * 0.08} className="h-full">
                <article
                  className={`h-full flex flex-col justify-between rounded-[12px] p-8 sm:p-9 border transition-shadow ${
                    isHighlighted
                      ? 'bg-[#0B1F3A] text-white border-[#0B1F3A] shadow-md'
                      : 'bg-white text-[#0B1F3A] border-[#E3E9F2]'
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
                        ${pkg.priceUSD.toLocaleString()}
                      </div>
                      <div
                        className={`text-xs tabular-nums mt-1 ${
                          isHighlighted ? 'text-[#9CC3E8]/80' : 'text-[#5B6B82]'
                        }`}
                      >
                        Approx. PKR {pkr.toLocaleString()}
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
                          <Check
                            className={`w-4 h-4 shrink-0 mt-0.5 ${
                              isHighlighted ? 'text-[#9CC3E8]' : 'text-[#0B1F3A]'
                            }`}
                          />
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
            );
          })}
        </div>
      </section>

      {/* Short FAQ Accordion (Pure CSS Grid expansion) */}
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
                    className="w-full py-5 min-h-[56px] flex items-center justify-between gap-4 text-left cursor-pointer transition-opacity duration-75 active:opacity-80"
                  >
                    <span className="font-medium text-base text-[#0B1F3A]">{faq.question}</span>
                    <Plus
                      className={`w-5 h-5 text-[#5B6B82] shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-45 text-[#0B1F3A]' : ''
                      }`}
                    />
                  </button>

                  <div className="faq-panel" data-open={isOpen ? 'true' : 'false'}>
                    <div>
                      <p className="pb-6 text-sm sm:text-base text-[#5B6B82] leading-relaxed max-w-2xl">
                        {faq.answer}
                      </p>
                    </div>
                  </div>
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
