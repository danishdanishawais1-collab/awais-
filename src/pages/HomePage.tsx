import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { useStudioData } from '../context/StudioDataContext';
import { PageHead } from '../components/PageHead';
import { InstantLink } from '../components/InstantLink';
import { getResponsiveImageAttrs } from '../lib/imageAttrs';
import {
  MaskedHeadline,
  Reveal,
  ResponsiveImage,
  StudioButton,
  useIsTouchDevice,
  usePrefersReducedMotion,
} from '../components/MotionPrimitives';

const HeroLogo3D = lazy(() =>
  import('../components/HeroLogo3D').then((m) => ({ default: m.HeroLogo3D })),
);

const HERO_FALLBACK_URL = '/images/hero-monogram-880.webp';

export const HomePage: React.FC = () => {
  const { services, portfolio, testimonials, settings } = useStudioData();
  const reduced = usePrefersReducedMotion();
  const isTouch = useIsTouchDevice();

  const heroRef = useRef<HTMLElement>(null);
  const threeWrapperRef = useRef<HTMLDivElement>(null);
  const [heroScrollProgress, setHeroScrollProgress] = useState(0);
  // SSR & mobile keep showDesktop3D = false so mobile never downloads Three.js
  const [showDesktop3D, setShowDesktop3D] = useState(false);

  const featuredServices = services.filter((s) => s.active).slice(0, 3);
  const featuredProjects = (
    portfolio.filter((p) => p.featured).length >= 3
      ? portfolio.filter((p) => p.featured)
      : portfolio
  ).slice(0, 3);
  const visibleTestimonials = testimonials.filter((t) => t.approved).slice(0, 3);

  const seo = settings.seoPages?.['/'] || {
    title: 'Awais Digital Studio | Logos and Websites for Small Businesses',
    description:
      'Independent design and web studio in Islamabad, Pakistan, crafting clear logos, brand identities, and websites for clients worldwide.',
  };

  // Load 3D emblem only on capable non-touch desktop after first paint
  useEffect(() => {
    if (reduced || isTouch || window.innerWidth < 768) {
      setShowDesktop3D(false);
      return;
    }
    const rafId = window.requestAnimationFrame(() => {
      setShowDesktop3D(true);
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [reduced, isTouch]);

  // Dynamically load GSAP ScrollTrigger on desktop only
  useEffect(() => {
    if (!showDesktop3D || !heroRef.current || !threeWrapperRef.current) return;

    let cancelled = false;
    let revertCtx: (() => void) | null = null;

    const setupScroll = async () => {
      try {
        const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
          import('gsap'),
          import('gsap/ScrollTrigger'),
        ]);
        if (cancelled || !heroRef.current) return;
        gsap.registerPlugin(ScrollTrigger);

        const ctx = gsap.context(() => {
          ScrollTrigger.create({
            trigger: heroRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
            onUpdate: (self) => {
              setHeroScrollProgress(self.progress);
              if (threeWrapperRef.current) {
                const p = self.progress;
                threeWrapperRef.current.style.transform = `translate3d(0, ${p * 36}px, 0) scale(${
                  1 - p * 0.08
                })`;
                threeWrapperRef.current.style.opacity = String(Math.max(0.15, 1 - p * 0.85));
              }
            },
          });
        }, heroRef);

        revertCtx = () => ctx.revert();
      } catch {
        // Safe fallback without scroll parallax
      }
    };

    void setupScroll();

    return () => {
      cancelled = true;
      revertCtx?.();
    };
  }, [showDesktop3D]);

  const heroImgAttrs = getResponsiveImageAttrs(settings.logoUrl || HERO_FALLBACK_URL, 880, 880);

  const heroImageFallback = (
    <div className="w-full aspect-square max-w-[440px] mx-auto rounded-[12px] overflow-hidden border border-white/10 bg-[#07152B]">
      <img
        src={heroImgAttrs.src}
        srcSet={heroImgAttrs.srcSet}
        sizes={heroImgAttrs.sizes}
        width={heroImgAttrs.width}
        height={heroImgAttrs.height}
        alt="Awais Digital Studio mark"
        loading="eager"
        decoding="sync"
        fetchPriority="high"
        referrerPolicy="no-referrer"
        className="w-full h-full object-cover"
      />
    </div>
  );

  const siteUrl = (settings.siteUrl || 'https://www.awaisdigitalstudio.com').replace(/\/+$/, '');
  const sameAs = [
    settings.fiverrUrl,
    settings.linkedinUrl,
    settings.instagramUrl,
    settings.behanceUrl,
    settings.pinterestUrl,
    settings.githubUrl,
  ]
    .map((u) => (u || '').trim())
    .filter((u) => /^https?:\/\//i.test(u));

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: settings.studioName || 'Awais Digital Studio',
    url: siteUrl,
    logo: settings.logoUrl || `${siteUrl}/og-image.png`,
    description: seo.description,
    email: settings.email,
    telephone: settings.phone,
    address: {
      '@type': 'PostalAddress',
      streetAddress: settings.address || 'Blue Area',
      addressLocality: 'Islamabad',
      addressCountry: 'PK',
    },
    contactPoint: [
      {
        '@type': 'ContactPoint',
        contactType: 'customer service',
        email: settings.email,
        telephone: settings.phone,
        areaServed: 'Worldwide',
        availableLanguage: ['English', 'Urdu'],
      },
    ],
    ...(sameAs.length > 0 ? { sameAs } : {}),
  };

  return (
    <>
      <PageHead title={seo.title} description={seo.description} jsonLd={jsonLd} />

      {/* 1. Navy Hero with Desktop 3D Emblem / Instant Mobile WebP */}
      <section
        ref={heroRef}
        className="relative bg-gradient-to-b from-[#0B1F3A] to-[#07152B] text-white min-h-[100dvh] flex items-center pt-24 pb-16 md:pt-28 md:pb-24 overflow-hidden"
      >
        <div className="max-w-[1200px] w-full mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <p className="text-xs sm:text-sm font-medium text-[#9CC3E8] tracking-wide">
              Awais Digital Studio · Islamabad, Pakistan
            </p>

            <MaskedHeadline
              as="h1"
              lines={[
                'Logos and websites for',
                'small businesses that want',
                'to look as good as they work.',
              ]}
              className="font-display text-[clamp(2.35rem,4.8vw,4.65rem)] leading-[1.08] font-normal text-white"
            />

            <p className="text-base sm:text-lg text-[#9CC3E8]/90 max-w-xl leading-relaxed">
              I partner directly with founders and small teams worldwide to craft memorable brand identities and clear, reliable websites.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-5">
              <StudioButton to="/contact" variant="primary-light" magnetic>
                Start a project
                <ArrowRight className="w-4 h-4" />
              </StudioButton>
              <InstantLink
                to="/work"
                className="editorial-link text-sm font-medium text-white/85 hover:text-white py-2.5 min-h-[44px]"
              >
                View selected work
              </InstantLink>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div ref={threeWrapperRef} className="w-full will-change-transform">
              {showDesktop3D ? (
                <Suspense fallback={heroImageFallback}>
                  <HeroLogo3D
                    logoUrl={settings.logoUrl}
                    scrollProgress={heroScrollProgress}
                  />
                </Suspense>
              ) : (
                heroImageFallback
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 2. Three Featured Services — Editorial Horizontal List */}
      <section className="bg-white py-24 md:py-32 border-b border-[#E3E9F2]">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
          <div className="lg:col-span-4 space-y-5">
            <Reveal>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#5B6B82]">
                What I Do
              </p>
              <h2 className="font-display text-3xl sm:text-4xl text-[#0B1F3A] mt-3 leading-tight">
                Focused work, done directly with you.
              </h2>
              <p className="text-sm sm:text-base text-[#5B6B82] mt-4 leading-relaxed">
                No agency hand-offs or bloated templates. Every brand mark and website is built carefully around your business.
              </p>
              <div className="pt-4">
                <InstantLink
                  to="/services"
                  className="editorial-link text-sm font-semibold text-[#0B1F3A] py-2 min-h-[44px]"
                >
                  See all services
                  <ArrowRight className="w-4 h-4" />
                </InstantLink>
              </div>
            </Reveal>
          </div>

          <div className="lg:col-span-8 divide-y divide-[#E3E9F2] border-t border-b border-[#E3E9F2]">
            {featuredServices.map((srv, index) => (
              <Reveal key={srv.id} delay={index * 0.08}>
                <article className="py-8 flex flex-col sm:flex-row sm:items-start justify-between gap-6">
                  <div className="space-y-2 max-w-xl">
                    <div className="flex items-center gap-3 text-xs text-[#5B6B82]">
                      <span className="tabular-nums font-semibold text-[#0B1F3A]">
                        0{index + 1}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{srv.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{srv.timeline}</span>
                    </div>
                    <h3 className="font-display text-2xl text-[#0B1F3A]">
                      {srv.title}
                    </h3>
                    <p className="text-sm sm:text-base text-[#5B6B82] leading-relaxed">
                      {srv.shortDesc}
                    </p>
                  </div>

                  <div className="sm:text-right shrink-0 space-y-2">
                    <p className="text-sm font-semibold text-[#0B1F3A] tabular-nums">
                      From ${srv.startingPriceUSD}
                    </p>
                    <InstantLink
                      to={`/contact?service=${encodeURIComponent(srv.title)}`}
                      className="editorial-link text-sm font-semibold text-[#0B1F3A] py-1.5 min-h-[40px]"
                    >
                      Request a quote
                      <ArrowRight className="w-3.5 h-3.5" />
                    </InstantLink>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Three Featured Projects — Asymmetric Editorial Showcase */}
      <section className="bg-[#F6F8FB] py-24 md:py-32">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 space-y-12">
          <Reveal>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
              <div className="space-y-3 max-w-xl">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#5B6B82]">
                  Selected Work
                </p>
                <h2 className="font-display text-3xl sm:text-4xl text-[#0B1F3A] leading-tight">
                  Brand identities and websites built to last.
                </h2>
              </div>
              <InstantLink
                to="/work"
                className="editorial-link text-sm font-semibold text-[#0B1F3A] py-2 min-h-[44px]"
              >
                Explore all projects
                <ArrowRight className="w-4 h-4" />
              </InstantLink>
            </div>
          </Reveal>

          {featuredProjects.length > 0 && (
            <div className="space-y-8">
              {/* Lead Featured Project (Split Wide Row) */}
              <Reveal>
                <InstantLink
                  to={`/work/${featuredProjects[0].slug}`}
                  data-cursor="view"
                  className="project-card-surface group block bg-white border border-[#E3E9F2] rounded-[12px] overflow-hidden"
                >
                  <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
                    <div className="lg:col-span-7 overflow-hidden">
                      <ResponsiveImage
                        src={featuredProjects[0].image}
                        alt={featuredProjects[0].title}
                        aspectClass="aspect-[4/3] lg:h-full"
                        imgClassName="project-card-img"
                      />
                    </div>
                    <div className="lg:col-span-5 p-8 sm:p-10 flex flex-col justify-between gap-6">
                      <div className="space-y-3">
                        <div className="flex items-center gap-2 text-xs text-[#5B6B82]">
                          <span>{featuredProjects[0].category}</span>
                          <span aria-hidden="true">·</span>
                          <span>{featuredProjects[0].year}</span>
                          {featuredProjects[0].isPlaceholder && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>Concept Placeholder</span>
                            </>
                          )}
                        </div>
                        <h3 className="font-display text-2xl sm:text-3xl text-[#0B1F3A]">
                          {featuredProjects[0].title}
                        </h3>
                        <p className="text-sm sm:text-base text-[#5B6B82] leading-relaxed">
                          {featuredProjects[0].problem}
                        </p>
                      </div>

                      <div className="flex items-center justify-between pt-4 border-t border-[#E3E9F2]">
                        <span className="text-xs text-[#5B6B82]">
                          {featuredProjects[0].deliverables.slice(0, 2).join(' · ')}
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B1F3A]">
                          View case study
                          <ArrowRight className="w-4 h-4 project-card-arrow opacity-80" />
                        </span>
                      </div>
                    </div>
                  </div>
                </InstantLink>
              </Reveal>

              {/* Secondary Two Projects */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {featuredProjects.slice(1, 3).map((project, idx) => (
                  <Reveal key={project.id} delay={(idx + 1) * 0.08}>
                    <InstantLink
                      to={`/work/${project.slug}`}
                      data-cursor="view"
                      className="project-card-surface group block bg-white border border-[#E3E9F2] rounded-[12px] overflow-hidden h-full"
                    >
                      <div className="overflow-hidden">
                        <ResponsiveImage
                          src={project.image}
                          alt={project.title}
                          aspectClass="aspect-[4/3]"
                          imgClassName="project-card-img"
                        />
                      </div>
                      <div className="p-7 space-y-3">
                        <div className="flex items-center gap-2 text-xs text-[#5B6B82]">
                          <span>{project.category}</span>
                          <span aria-hidden="true">·</span>
                          <span>{project.year}</span>
                          {project.isPlaceholder && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>Concept Placeholder</span>
                            </>
                          )}
                        </div>
                        <div className="flex items-start justify-between gap-4">
                          <h3 className="font-display text-2xl text-[#0B1F3A]">
                            {project.title}
                          </h3>
                          <ArrowRight className="w-4 h-4 text-[#0B1F3A] shrink-0 mt-1.5 project-card-arrow opacity-75" />
                        </div>
                        <p className="text-sm text-[#5B6B82] leading-relaxed">
                          {project.whatIDid}
                        </p>
                      </div>
                    </InstantLink>
                  </Reveal>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 4. Contrast Navy Band — Client Testimonials */}
      <section className="bg-[#0B1F3A] text-white py-24 md:py-32">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 space-y-12">
          <Reveal>
            <div className="max-w-xl space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#9CC3E8]">
                Client Notes
              </p>
              <h2 className="font-display text-3xl sm:text-4xl text-white leading-tight">
                What business owners say after launch.
              </h2>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {visibleTestimonials.map((item, idx) => (
              <Reveal key={item.id} delay={idx * 0.08}>
                <figure className="h-full flex flex-col justify-between p-7 rounded-[12px] border border-white/15 bg-[#07152B]/60">
                  <blockquote className="text-sm sm:text-base text-white/90 leading-relaxed">
                    "{item.quote}"
                  </blockquote>
                  <figcaption className="pt-6 mt-6 border-t border-white/10">
                    <div className="font-semibold text-sm text-white">{item.name}</div>
                    <div className="text-xs text-[#9CC3E8]/85 mt-0.5">
                      {item.role}, {item.company}
                    </div>
                    <div className="text-xs text-white/50 mt-1">{item.serviceUsed}</div>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Closing Call to Action */}
      <section className="bg-white py-24 md:py-32">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
          <Reveal>
            <div className="bg-[#F6F8FB] border border-[#E3E9F2] rounded-[12px] p-8 sm:p-14 flex flex-col md:flex-row md:items-center justify-between gap-8">
              <div className="space-y-3 max-w-xl">
                <h2 className="font-display text-3xl sm:text-4xl text-[#0B1F3A] leading-tight">
                  Ready to give your business a clearer online home?
                </h2>
                <p className="text-sm sm:text-base text-[#5B6B82]">
                  Tell me a bit about your business and what you need. I reply personally within 24 hours with next steps.
                </p>
              </div>
              <div className="shrink-0">
                <StudioButton to="/contact" variant="primary-navy" magnetic>
                  Start a project
                  <ArrowRight className="w-4 h-4" />
                </StudioButton>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
};
