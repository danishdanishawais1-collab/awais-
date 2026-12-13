import React from 'react';
import { ArrowRight, ArrowUpRight, MapPin } from 'lucide-react';
import { useStudioData } from '../context/StudioDataContext';
import { PageHead } from '../components/PageHead';
import {
  MaskedHeadline,
  Reveal,
  ResponsiveImage,
  StudioButton,
} from '../components/MotionPrimitives';
import { STUDIO_TOOLS } from '../data/defaultContent';

const studioWorkspaceImg = '/images/about-workspace-896.webp';

export const AboutPage: React.FC = () => {
  const { settings } = useStudioData();

  const seo = settings.seoPages?.['/about'] || {
    title: 'About | Awais Digital Studio',
    description:
      'Meet Awais, an independent designer and web developer in Islamabad, Pakistan working directly with small businesses worldwide.',
  };

  const photoSrc = settings.founderPhotoUrl || studioWorkspaceImg;
  const isPlaceholderPhoto = !settings.founderPhotoUrl;

  return (
    <>
      <PageHead title={seo.title} description={seo.description} />

      <section className="bg-white pt-32 pb-20 md:pt-40 md:pb-28 border-b border-[#E3E9F2]">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          <div className="lg:col-span-7 space-y-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#5B6B82]">
              About
            </p>
            <MaskedHeadline
              as="h1"
              lines={['Independent design and code,', 'straight from Islamabad.']}
              className="font-display text-[clamp(2.2rem,4.5vw,3.75rem)] leading-[1.1] text-[#0B1F3A]"
            />

            <Reveal delay={0.18}>
              <div className="space-y-5 text-base text-[#5B6B82] leading-relaxed pt-2 max-w-2xl">
                <p>
                  Awais Digital Studio is my independent practice based in Islamabad, Pakistan. I help small businesses, founders, and growing teams build visual identities and websites they feel proud to share.
                </p>
                <p>
                  Most small businesses do not need bloated agency retainers or confusing technical jargon. They need a clear logo that works in print and online, a website that explains what they do within five seconds, and one reliable person they can message directly when something needs updating.
                </p>
                <p>
                  When you work with me, you speak directly with the person sketching your logo and writing your code. I keep my project queue small so every client gets attentive replies and careful work across time zones.
                </p>
              </div>
            </Reveal>

            <Reveal delay={0.25}>
              <div className="pt-4 flex flex-wrap items-center gap-6 text-sm text-[#0B1F3A]">
                <span className="inline-flex items-center gap-2 font-medium">
                  <MapPin className="w-4 h-4 text-[#5B6B82]" />
                  {settings.address} · Serving clients worldwide
                </span>
              </div>
            </Reveal>

            <Reveal delay={0.3}>
              <div className="pt-4 flex flex-wrap items-center gap-5">
                <StudioButton to="/contact" variant="primary-navy" magnetic>
                  Work with me
                  <ArrowRight className="w-4 h-4" />
                </StudioButton>
                {settings.fiverrUrl && (
                  <a
                    href={settings.fiverrUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="editorial-link text-sm font-semibold text-[#0B1F3A] py-2.5 min-h-[44px]"
                  >
                    Visit Fiverr Profile
                    <ArrowUpRight className="w-4 h-4" />
                  </a>
                )}
              </div>
            </Reveal>
          </div>

          <div className="lg:col-span-5">
            <Reveal delay={0.15}>
              <figure className="space-y-3">
                <div className="rounded-[12px] overflow-hidden border border-[#E3E9F2]">
                  <ResponsiveImage
                    src={photoSrc}
                    alt="Awais Digital Studio workspace in Islamabad"
                    aspectClass="aspect-[3/4]"
                    width={896}
                    height={1200}
                    revealMask
                  />
                </div>
                <figcaption className="text-xs text-[#5B6B82]">
                  {isPlaceholderPhoto
                    ? 'Studio desk placeholder. Upload your personal portrait in the admin panel.'
                    : 'Awais Digital Studio · Islamabad, Pakistan'}
                </figcaption>
              </figure>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Tools I Use */}
      <section className="bg-[#F6F8FB] py-20 md:py-28">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-4 space-y-3">
            <Reveal>
              <h2 className="font-display text-3xl text-[#0B1F3A]">Tools I use</h2>
              <p className="text-sm sm:text-base text-[#5B6B82] leading-relaxed">
                Everyday tools chosen for clean vector output, readable typography, and reliable websites.
              </p>
            </Reveal>
          </div>

          <div className="lg:col-span-8">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {STUDIO_TOOLS.map((tool, i) => (
                <Reveal key={tool} delay={i * 0.03}>
                  <div className="bg-white border border-[#E3E9F2] rounded-[10px] px-5 py-4 text-sm font-medium text-[#0B1F3A]">
                    {tool}
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
