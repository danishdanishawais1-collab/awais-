import React from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { useStudioData } from '../context/StudioDataContext';
import { PageHead } from '../components/PageHead';
import { InstantLink } from '../components/InstantLink';
import {
  MaskedHeadline,
  Reveal,
  StudioButton,
} from '../components/MotionPrimitives';
import { DEFAULT_SETTINGS, DEFAULT_SITE_URL } from '../data/defaultContent';

function resolveSiteUrl(siteUrl?: string): string {
  return (siteUrl || DEFAULT_SITE_URL).replace(/\/+$/, '');
}

export const LogoDesignPage: React.FC = () => {
  const { settings } = useStudioData();
  const seo = settings.seoPages?.['/logo-design'] || DEFAULT_SETTINGS.seoPages!['/logo-design'];
  const siteUrl = resolveSiteUrl(settings.siteUrl);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: 'Custom Logo Design for Small Businesses',
    description: seo.description,
    url: `${siteUrl}/logo-design`,
    provider: {
      '@type': 'Organization',
      name: settings.studioName,
      url: siteUrl,
    },
    areaServed: 'Worldwide',
    offers: {
      '@type': 'Offer',
      price: 250,
      priceCurrency: 'USD',
    },
  };

  const deliverables = [
    'Three original logo directions sketched by hand',
    'Editable vector master files (AI, EPS, SVG)',
    'Print-ready PDF and sharp web PNG exports',
    'Primary color palette with hex, RGB, and CMYK values',
    'Font pairing recommendations for headlines and body text',
    'Full commercial ownership upon final approval',
  ];

  const faqs = [
    {
      q: 'How long does custom logo design take?',
      a: 'Initial logo concepts are shared within 4 to 5 business days. Most projects finish inside 1 to 2 weeks depending on feedback timing.',
    },
    {
      q: 'Will my logo look sharp on signs, packaging, and small mobile icons?',
      a: 'Yes. Every mark is drawn as clean vector geometry in Adobe Illustrator and tested at favicon size as well as large print dimensions.',
    },
    {
      q: 'What does a logo project cost?',
      a: 'Standalone logo design starts at $250 USD (approx. PKR 70,000), paid 50% upfront and 50% on final approval.',
    },
  ];

  return (
    <>
      <PageHead title={seo.title} description={seo.description} jsonLd={jsonLd} />

      <section className="bg-white pt-32 pb-16 md:pt-40 md:pb-24 border-b border-[#E3E9F2]">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 space-y-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#5B6B82]">
            Awais Digital Studio · Logo Design
          </p>
          <MaskedHeadline
            as="h1"
            lines={['Custom logo design built', 'to stay memorable for years.']}
            className="font-display text-[clamp(2.2rem,4.5vw,3.75rem)] leading-[1.1] text-[#0B1F3A] max-w-3xl"
          />
          <Reveal delay={0.14}>
            <p className="text-base sm:text-lg text-[#5B6B82] max-w-2xl leading-relaxed">
              No stock icons or generic templates. I design simple, distinctive brand marks from Islamabad for growing businesses worldwide, starting at $250 USD.
            </p>
          </Reveal>
          <Reveal delay={0.2}>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <StudioButton
                to={`/contact?service=${encodeURIComponent('Logo & Brand Identity Design')}`}
                variant="primary-navy"
              >
                Request a logo quote
                <ArrowRight className="w-4 h-4" />
              </StudioButton>
              <InstantLink
                to="/work"
                className="editorial-link text-sm font-semibold text-[#0B1F3A] py-2 min-h-[44px]"
              >
                See brand examples
                <ArrowRight className="w-4 h-4" />
              </InstantLink>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="bg-[#F6F8FB] py-20 md:py-28 border-b border-[#E3E9F2]">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5 space-y-4">
            <h2 className="font-display text-3xl text-[#0B1F3A] leading-tight">
              Every file format your printer and developer need.
            </h2>
            <p className="text-sm sm:text-base text-[#5B6B82] leading-relaxed">
              Many small businesses end up stuck with a blurry PNG they cannot scale. You receive organized vector source files ready for websites, business cards, packaging, and storefront signs.
            </p>
            <div className="pt-2 space-y-2 text-sm">
              <p className="font-semibold text-[#0B1F3A]">Related studio pages</p>
              <div className="flex flex-wrap gap-4">
                <InstantLink to="/brand-identity" className="editorial-link text-[#0B1F3A]">
                  Full Brand Identity
                </InstantLink>
                <InstantLink to="/pricing" className="editorial-link text-[#0B1F3A]">
                  Package Pricing
                </InstantLink>
                <InstantLink to="/services" className="editorial-link text-[#0B1F3A]">
                  All Services
                </InstantLink>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 bg-white border border-[#E3E9F2] rounded-[12px] p-7 sm:p-10 space-y-5">
            <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-[#5B6B82]">
              What is included
            </h3>
            <ul className="space-y-3">
              {deliverables.map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm sm:text-base text-[#0B1F3A]">
                  <Check className="w-4 h-4 text-[#0B1F3A] shrink-0 mt-1" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <div className="pt-4 border-t border-[#E3E9F2] flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs text-[#5B6B82]">Starting price</p>
                <p className="font-display text-2xl text-[#0B1F3A]">$250 USD · 1-2 weeks</p>
              </div>
              <StudioButton
                to={`/contact?service=${encodeURIComponent('Logo & Brand Identity Design')}`}
                variant="primary-navy"
              >
                Start your logo
                <ArrowRight className="w-4 h-4" />
              </StudioButton>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white py-20 md:py-24">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 space-y-8">
          <h2 className="font-display text-3xl text-[#0B1F3A]">Common questions about logo design</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {faqs.map((f) => (
              <div key={f.q} className="bg-[#F6F8FB] border border-[#E3E9F2] rounded-[12px] p-6 space-y-2.5">
                <h3 className="font-display text-lg text-[#0B1F3A]">{f.q}</h3>
                <p className="text-sm text-[#5B6B82] leading-relaxed">{f.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
};

export const BrandIdentityPage: React.FC = () => {
  const { settings } = useStudioData();
  const seo =
    settings.seoPages?.['/brand-identity'] || DEFAULT_SETTINGS.seoPages!['/brand-identity'];
  const siteUrl = resolveSiteUrl(settings.siteUrl);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: 'Brand Identity Design & Stationery',
    description: seo.description,
    url: `${siteUrl}/brand-identity`,
    provider: {
      '@type': 'Organization',
      name: settings.studioName,
      url: siteUrl,
    },
    areaServed: 'Worldwide',
    offers: {
      '@type': 'Offer',
      price: 450,
      priceCurrency: 'USD',
    },
  };

  const pillars = [
    {
      title: 'Logo system & variations',
      detail:
        'Primary horizontal mark, stacked mark, and compact monogram icon so your brand stays readable on a billboard or a mobile avatar.',
    },
    {
      title: 'Colors & typography rules',
      detail:
        'Practical font pairings and a restrained palette tested for contrast in print and on screens, documented in a clear visual reference sheet.',
    },
    {
      title: 'Stationery, packaging & social kit',
      detail:
        'Print-ready business cards, letterheads, invoice headers, box dielines, and social profile banners prepared so your team launches consistently.',
    },
  ];

  return (
    <>
      <PageHead title={seo.title} description={seo.description} jsonLd={jsonLd} />

      <section className="bg-white pt-32 pb-16 md:pt-40 md:pb-24 border-b border-[#E3E9F2]">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 space-y-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#5B6B82]">
            Awais Digital Studio · Brand Identity
          </p>
          <MaskedHeadline
            as="h1"
            lines={['Visual identity systems', 'that make every touchpoint feel unified.']}
            className="font-display text-[clamp(2.2rem,4.5vw,3.75rem)] leading-[1.1] text-[#0B1F3A] max-w-3xl"
          />
          <Reveal delay={0.14}>
            <p className="text-base sm:text-lg text-[#5B6B82] max-w-2xl leading-relaxed">
              A strong business needs more than a single mark. I build cohesive brand guidelines, print stationery, packaging layouts, and digital templates that help customers trust you faster.
            </p>
          </Reveal>
          <Reveal delay={0.2}>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <StudioButton
                to={`/contact?service=${encodeURIComponent('Logo & Brand Identity Design')}`}
                variant="primary-navy"
              >
                Plan your brand identity
                <ArrowRight className="w-4 h-4" />
              </StudioButton>
              <InstantLink
                to="/work"
                className="editorial-link text-sm font-semibold text-[#0B1F3A] py-2 min-h-[44px]"
              >
                Browse identity case studies
                <ArrowRight className="w-4 h-4" />
              </InstantLink>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="bg-[#F6F8FB] py-20 md:py-28 border-b border-[#E3E9F2]">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 space-y-10">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {pillars.map((item, idx) => (
              <div
                key={item.title}
                className="bg-white border border-[#E3E9F2] rounded-[12px] p-7 space-y-3"
              >
                <p className="text-xs font-semibold tabular-nums text-[#5B6B82]">0{idx + 1}</p>
                <h2 className="font-display text-2xl text-[#0B1F3A]">{item.title}</h2>
                <p className="text-sm text-[#5B6B82] leading-relaxed">{item.detail}</p>
              </div>
            ))}
          </div>

          <div className="bg-white border border-[#E3E9F2] rounded-[12px] p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <h2 className="font-display text-2xl sm:text-3xl text-[#0B1F3A]">
                Need both a brand identity and a custom website?
              </h2>
              <p className="text-sm sm:text-base text-[#5B6B82]">
                Combine identity design with a responsive website or online store so your typography, color rules, and photography flow straight from print to web.
              </p>
              <div className="flex flex-wrap gap-4 pt-1 text-sm">
                <InstantLink to="/logo-design" className="editorial-link text-[#0B1F3A]">
                  Logo Design Only
                </InstantLink>
                <InstantLink to="/website-design-islamabad" className="editorial-link text-[#0B1F3A]">
                  Website Design
                </InstantLink>
                <InstantLink to="/pricing" className="editorial-link text-[#0B1F3A]">
                  View Packages
                </InstantLink>
              </div>
            </div>
            <StudioButton to="/contact" variant="primary-navy" className="shrink-0">
              Start a project
              <ArrowRight className="w-4 h-4" />
            </StudioButton>
          </div>
        </div>
      </section>
    </>
  );
};

export const WebsiteDesignIslamabadPage: React.FC = () => {
  const { settings } = useStudioData();
  const seo =
    settings.seoPages?.['/website-design-islamabad'] ||
    DEFAULT_SETTINGS.seoPages!['/website-design-islamabad'];
  const siteUrl = resolveSiteUrl(settings.siteUrl);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: 'Website Design & Development in Islamabad',
    description: seo.description,
    url: `${siteUrl}/website-design-islamabad`,
    provider: {
      '@type': 'Organization',
      name: settings.studioName,
      url: siteUrl,
      address: {
        '@type': 'PostalAddress',
        streetAddress: settings.address || 'Blue Area',
        addressLocality: 'Islamabad',
        addressCountry: 'PK',
      },
    },
    areaServed: ['Islamabad', 'Pakistan', 'Worldwide'],
    offers: {
      '@type': 'Offer',
      price: 450,
      priceCurrency: 'USD',
    },
  };

  const highlights = [
    'Custom React, TypeScript, or light WordPress builds tailored to your business',
    'Tested on real Android, iPhone, tablet, and desktop screens',
    'Search-friendly page structure, schema metadata, and fast mobile loading',
    'Built-in contact forms with email alerts and direct WhatsApp links',
    'English, Urdu, and Arabic layout support when required',
    'Flexible payments via local Pakistani bank transfer, Wise, Payoneer, or Stripe',
  ];

  return (
    <>
      <PageHead title={seo.title} description={seo.description} jsonLd={jsonLd} />

      <section className="bg-white pt-32 pb-16 md:pt-40 md:pb-24 border-b border-[#E3E9F2]">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 space-y-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#5B6B82]">
            Blue Area, Islamabad · Pakistan &amp; Worldwide
          </p>
          <MaskedHeadline
            as="h1"
            lines={['Website design in Islamabad', 'for local and international businesses.']}
            className="font-display text-[clamp(2.2rem,4.5vw,3.75rem)] leading-[1.1] text-[#0B1F3A] max-w-3xl"
          />
          <Reveal delay={0.14}>
            <p className="text-base sm:text-lg text-[#5B6B82] max-w-2xl leading-relaxed">
              Based in Islamabad, I work directly with business owners in Pakistan, the UK, the UAE, Europe, and North America to build fast, reliable websites starting at $450 USD.
            </p>
          </Reveal>
          <Reveal delay={0.2}>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <StudioButton
                to={`/contact?service=${encodeURIComponent('Custom Website Design & Development')}`}
                variant="primary-navy"
              >
                Request a website quote
                <ArrowRight className="w-4 h-4" />
              </StudioButton>
              <InstantLink
                to="/process"
                className="editorial-link text-sm font-semibold text-[#0B1F3A] py-2 min-h-[44px]"
              >
                How the 6-step process works
                <ArrowRight className="w-4 h-4" />
              </InstantLink>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="bg-[#F6F8FB] py-20 md:py-28">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-7 bg-white border border-[#E3E9F2] rounded-[12px] p-7 sm:p-10 space-y-5">
            <h2 className="font-display text-2xl sm:text-3xl text-[#0B1F3A]">
              What makes a business website actually perform
            </h2>
            <p className="text-sm sm:text-base text-[#5B6B82] leading-relaxed">
              Most visitors decide within seconds whether a business looks trustworthy. Instead of slow templates packed with unused scripts, every site is structured clearly so customers on mobile data can read your offer and contact you right away.
            </p>
            <ul className="space-y-3 pt-2">
              {highlights.map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm text-[#0B1F3A]">
                  <Check className="w-4 h-4 text-[#0B1F3A] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white border border-[#E3E9F2] rounded-[12px] p-7 space-y-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#5B6B82]">
                Starting packages
              </p>
              <h3 className="font-display text-2xl text-[#0B1F3A]">From $450 USD</h3>
              <p className="text-sm text-[#5B6B82] leading-relaxed">
                Essential Launch websites deliver in 1 to 2 weeks. Larger multi-page sites and e-commerce stores deliver in 2 to 5 weeks.
              </p>
              <div className="pt-2 flex flex-col gap-3">
                <StudioButton to="/pricing" variant="primary-navy" className="w-full">
                  Compare 3 packages
                  <ArrowRight className="w-4 h-4" />
                </StudioButton>
                <InstantLink
                  to="/services"
                  className="editorial-link text-sm font-semibold text-[#0B1F3A]"
                >
                  Explore all studio services
                </InstantLink>
              </div>
            </div>

            <div className="bg-white border border-[#E3E9F2] rounded-[12px] p-7 space-y-2 text-sm text-[#5B6B82]">
              <p className="font-semibold text-[#0B1F3A]">Direct Islamabad studio contact</p>
              <p>{settings.address}</p>
              <p>WhatsApp: {settings.phone}</p>
              <p>{settings.email}</p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
