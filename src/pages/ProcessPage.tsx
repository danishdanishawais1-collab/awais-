import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { PROCESS_STEPS } from '../data/defaultContent';
import { useStudioData } from '../context/StudioDataContext';
import { PageHead } from '../components/PageHead';
import {
  MaskedHeadline,
  Reveal,
  StudioButton,
  useIsTouchDevice,
  usePrefersReducedMotion,
} from '../components/MotionPrimitives';

export const ProcessPage: React.FC = () => {
  const { settings } = useStudioData();
  const reduced = usePrefersReducedMotion();
  const isTouch = useIsTouchDevice();
  const containerRef = useRef<HTMLDivElement>(null);
  const lineFillRef = useRef<HTMLDivElement>(null);
  const stepRefs = useRef<Array<HTMLDivElement | null>>([]);
  const [activeIndex, setActiveIndex] = useState(0);

  const seo = settings.seoPages?.['/process'] || {
    title: 'Process | Awais Digital Studio',
    description:
      'Six clear steps from our first conversation to launch day, with direct communication throughout.',
  };

  useEffect(() => {
    if (reduced || isTouch || window.innerWidth < 768 || !containerRef.current || !lineFillRef.current) {
      return;
    }

    let cancelled = false;
    let revertCtx: (() => void) | null = null;

    const initScroll = async () => {
      try {
        const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
          import('gsap'),
          import('gsap/ScrollTrigger'),
        ]);
        if (cancelled || !containerRef.current || !lineFillRef.current) return;
        gsap.registerPlugin(ScrollTrigger);

        const ctx = gsap.context(() => {
          gsap.fromTo(
            lineFillRef.current,
            { scaleY: 0 },
            {
              scaleY: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: containerRef.current,
                start: 'top 60%',
                end: 'bottom 55%',
                scrub: true,
              },
            },
          );

          stepRefs.current.forEach((el, idx) => {
            if (!el) return;
            ScrollTrigger.create({
              trigger: el,
              start: 'top 58%',
              end: 'bottom 42%',
              onEnter: () => setActiveIndex(idx),
              onEnterBack: () => setActiveIndex(idx),
            });
          });
        }, containerRef);

        revertCtx = () => ctx.revert();
      } catch {}
    };

    void initScroll();

    return () => {
      cancelled = true;
      revertCtx?.();
    };
  }, [reduced, isTouch]);

  return (
    <>
      <PageHead title={seo.title} description={seo.description} />

      <section className="bg-white pt-32 pb-16 md:pt-40 md:pb-20 border-b border-[#E3E9F2]">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 space-y-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#5B6B82]">
            Process
          </p>
          <MaskedHeadline
            as="h1"
            lines={['Six straightforward steps', 'from idea to launch.']}
            className="font-display text-[clamp(2.2rem,4.5vw,3.75rem)] leading-[1.1] text-[#0B1F3A] max-w-3xl"
          />
          <p className="text-base sm:text-lg text-[#5B6B82] max-w-2xl leading-relaxed">
            You always know what stage we are in, what comes next, and when you will see drafts.
          </p>
        </div>
      </section>

      <section className="bg-[#F6F8FB] py-20 md:py-28">
        <div ref={containerRef} className="max-w-[920px] mx-auto px-5 sm:px-8 relative">
          {/* Vertical Drawing Track */}
          <div
            aria-hidden="true"
            className="hidden sm:block absolute left-9 top-6 bottom-6 w-[1px] bg-[#E3E9F2]"
          >
            <div
              ref={lineFillRef}
              style={{ transformOrigin: 'top center' }}
              className={`w-full h-full bg-[#0B1F3A] ${reduced || isTouch ? 'scale-y-100' : 'scale-y-0'}`}
            />
          </div>

          <div className="space-y-10">
            {PROCESS_STEPS.map((step, idx) => {
              const isActive = reduced || isTouch || idx <= activeIndex;
              return (
                <div
                  key={step.number}
                  ref={(el) => {
                    stepRefs.current[idx] = el;
                  }}
                >
                  <Reveal delay={idx * 0.04}>
                    <div
                      className={`sm:pl-20 relative transition-opacity duration-300 ${
                        isActive ? 'opacity-100' : 'opacity-70'
                      }`}
                    >
                      {/* Single clean numbering marker */}
                      <div
                        className={`sm:absolute sm:left-0 sm:top-6 w-10 h-10 rounded-full border flex items-center justify-center text-xs font-semibold tabular-nums transition-colors duration-300 mb-4 sm:mb-0 ${
                          isActive
                            ? 'bg-[#0B1F3A] text-white border-[#0B1F3A]'
                            : 'bg-white text-[#5B6B82] border-[#E3E9F2]'
                        }`}
                      >
                        {step.number}
                      </div>

                      <div className="bg-white border border-[#E3E9F2] rounded-[12px] p-7 sm:p-9 space-y-3">
                        <h2 className="font-display text-2xl text-[#0B1F3A]">{step.title}</h2>
                        <p className="text-base text-[#0B1F3A] font-medium leading-relaxed">
                          {step.summary}
                        </p>
                        <p className="text-sm sm:text-base text-[#5B6B82] leading-relaxed">
                          {step.detail}
                        </p>
                      </div>
                    </div>
                  </Reveal>
                </div>
              );
            })}
          </div>

          <div className="mt-16 pt-10 border-t border-[#E3E9F2] flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <p className="text-base text-[#5B6B82]">
              Ready to get started with step 01?
            </p>
            <StudioButton to="/contact" variant="primary-navy" magnetic>
              Start a project
              <ArrowRight className="w-4 h-4" />
            </StudioButton>
          </div>
        </div>
      </section>
    </>
  );
};
