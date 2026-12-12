import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { useStudioData } from '../context/StudioDataContext';
import { PageHead } from '../components/PageHead';
import { InstantLink } from '../components/InstantLink';
import {
  MaskedHeadline,
  Reveal,
  ResponsiveImage,
  useIsTouchDevice,
  usePrefersReducedMotion,
} from '../components/MotionPrimitives';
import { PortfolioItem, ProjectCategory } from '../types';

const FILTERS: Array<'All' | ProjectCategory> = [
  'All',
  'Logo & Brand',
  'Websites',
  'E-commerce',
];

const MockupTiltCard: React.FC<{ project: PortfolioItem }> = ({ project }) => {
  const isTouch = useIsTouchDevice();
  const reduced = usePrefersReducedMotion();
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const isLogoMockup = project.category === 'Logo & Brand';

  const onMouseMove = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (isTouch || reduced || !isLogoMockup) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -py * 5, ry: px * 6 });
  };

  const onMouseLeave = () => {
    if (tilt.rx !== 0 || tilt.ry !== 0) {
      setTilt({ rx: 0, ry: 0 });
    }
  };

  return (
    <InstantLink
      to={`/work/${project.slug}`}
      data-cursor="view"
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
      style={
        isLogoMockup && !isTouch && !reduced
          ? {
              transform: `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
              transition: tilt.rx === 0 ? 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)' : 'none',
            }
          : undefined
      }
      className="project-card-surface group block bg-white border border-[#E3E9F2] rounded-[12px] overflow-hidden h-full"
    >
      <div className="relative overflow-hidden">
        <ResponsiveImage
          src={project.image}
          alt={project.title}
          aspectClass="aspect-[4/3]"
          imgClassName="project-card-img"
        />
      </div>

      <div className="p-6 sm:p-7 space-y-3">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#5B6B82]">
          <span>{project.category}</span>
          <span aria-hidden="true">·</span>
          <span>{project.year}</span>
          {project.mockupType !== 'browser' && (
            <>
              <span aria-hidden="true">·</span>
              <span className="capitalize">{project.mockupType.replace('-', ' ')} mockup</span>
            </>
          )}
          {project.isPlaceholder && (
            <>
              <span aria-hidden="true">·</span>
              <span>Concept Placeholder</span>
            </>
          )}
        </div>

        <div className="flex items-start justify-between gap-4">
          <h3 className="font-display text-2xl text-[#0B1F3A] leading-snug">
            {project.title}
          </h3>
          <ArrowRight className="w-4 h-4 text-[#0B1F3A] shrink-0 mt-1.5 project-card-arrow opacity-75" />
        </div>

        <p className="text-sm text-[#5B6B82] leading-relaxed">{project.problem}</p>
      </div>
    </InstantLink>
  );
};

export const WorkPage: React.FC = () => {
  const { portfolio, settings } = useStudioData();
  const [filter, setFilter] = useState<'All' | ProjectCategory>('All');
  const isTouch = useIsTouchDevice();
  const reduced = usePrefersReducedMotion();

  const showcaseSectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  const sortedPortfolio = [...portfolio].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  const featuredItems = sortedPortfolio.slice(0, 4);
  const filteredProjects =
    filter === 'All'
      ? sortedPortfolio
      : sortedPortfolio.filter((item) => item.category === filter);

  const seo = settings.seoPages?.['/work'] || {
    title: 'Work | Awais Digital Studio',
    description:
      'Selected brand identity, website, and online store projects from Awais Digital Studio.',
  };

  // Pinned horizontal-scroll showcase dynamically loaded on desktop only
  useEffect(() => {
    if (isTouch || reduced || !showcaseSectionRef.current || !trackRef.current) return;
    if (window.innerWidth < 1024) return;

    let cancelled = false;
    let revertCtx: (() => void) | null = null;

    const initScroll = async () => {
      try {
        const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
          import('gsap'),
          import('gsap/ScrollTrigger'),
        ]);
        if (cancelled || !showcaseSectionRef.current || !trackRef.current) return;
        gsap.registerPlugin(ScrollTrigger);

        const ctx = gsap.context(() => {
          const track = trackRef.current;
          if (!track) return;
          const getScrollAmount = () => -(track.scrollWidth - window.innerWidth + 120);

          gsap.to(track, {
            x: getScrollAmount,
            ease: 'none',
            scrollTrigger: {
              trigger: showcaseSectionRef.current,
              start: 'top top',
              end: () => `+=${Math.max(400, track.scrollWidth - window.innerWidth + 120)}`,
              pin: true,
              scrub: 0.8,
              invalidateOnRefresh: true,
            },
          });
        }, showcaseSectionRef);

        revertCtx = () => ctx.revert();
      } catch {}
    };

    void initScroll();

    return () => {
      cancelled = true;
      revertCtx?.();
    };
  }, [isTouch, reduced, featuredItems.length]);

  return (
    <>
      <PageHead title={seo.title} description={seo.description} />

      {/* Header */}
      <section className="bg-white pt-32 pb-16 md:pt-40 md:pb-20 border-b border-[#E3E9F2]">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 space-y-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#5B6B82]">
            Selected Work
          </p>
          <MaskedHeadline
            as="h1"
            lines={['Brand identities and', 'websites built with care.']}
            className="font-display text-[clamp(2.2rem,4.5vw,3.75rem)] leading-[1.1] text-[#0B1F3A] max-w-3xl"
          />
          <p className="text-base sm:text-lg text-[#5B6B82] max-w-2xl leading-relaxed">
            Leading with logo and brand identity systems, followed by custom websites and online stores. Concept placeholders are clearly marked until replaced with client uploads.
          </p>
        </div>
      </section>

      {/* Featured Horizontal Showcase (Pinned on Desktop, Snap Carousel on Mobile) */}
      <section
        ref={showcaseSectionRef}
        className="bg-[#0B1F3A] text-white py-16 lg:py-24 overflow-hidden"
      >
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 mb-8 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#9CC3E8]">
              Featured Showcase
            </p>
            <h2 className="font-display text-2xl sm:text-3xl text-white mt-2">
              Identity mockups & storefronts
            </h2>
          </div>
          <p className="text-xs text-white/60 hidden lg:block">
            Scroll to explore featured work
          </p>
        </div>

        {/* Desktop horizontal track / Mobile snap carousel */}
        <div
          ref={trackRef}
          className="flex gap-6 px-5 sm:px-8 lg:pl-[max(2rem,calc((100vw-1200px)/2+2rem))] overflow-x-auto lg:overflow-visible snap-x snap-mandatory pb-4 lg:pb-0 no-scrollbar"
        >
          {featuredItems.map((project, idx) => (
            <InstantLink
              key={project.id}
              to={`/work/${project.slug}`}
              data-cursor="view"
              className="snap-start shrink-0 w-[84vw] sm:w-[420px] lg:w-[460px] bg-[#07152B] border border-white/15 rounded-[12px] overflow-hidden group"
            >
              <div className="overflow-hidden">
                <ResponsiveImage
                  src={project.image}
                  alt={project.title}
                  aspectClass="aspect-[4/3]"
                  imgClassName="project-card-img"
                  priority={idx === 0}
                />
              </div>
              <div className="p-6 space-y-2">
                <div className="text-xs text-[#9CC3E8]/85 flex items-center gap-2">
                  <span>{project.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{project.year}</span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-display text-xl text-white">{project.title}</h3>
                  <ArrowRight className="w-4 h-4 text-[#9CC3E8] shrink-0" />
                </div>
              </div>
            </InstantLink>
          ))}
        </div>
      </section>

      {/* Filterable Project Grid */}
      <section className="bg-[#F6F8FB] py-24 md:py-32">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 space-y-12">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <h2 className="font-display text-2xl sm:text-3xl text-[#0B1F3A]">
              All Case Studies
            </h2>

            <div
              role="tablist"
              aria-label="Filter projects by category"
              className="inline-flex flex-wrap items-center gap-1.5 p-1 bg-white border border-[#E3E9F2] rounded-[10px]"
            >
              {FILTERS.map((cat) => {
                const active = filter === cat;
                return (
                  <button
                    key={cat}
                    role="tab"
                    aria-selected={active}
                    type="button"
                    onClick={() => setFilter(cat)}
                    className={`min-h-[40px] px-4 py-1.5 rounded-[8px] text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-all duration-75 active:scale-[0.97] cursor-pointer ${
                      active
                        ? 'bg-[#0B1F3A] text-white'
                        : 'text-[#5B6B82] hover:text-[#0B1F3A]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {filteredProjects.map((project, idx) => (
              <Reveal key={project.id} delay={idx * 0.04}>
                <MockupTiltCard project={project} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  );
};
