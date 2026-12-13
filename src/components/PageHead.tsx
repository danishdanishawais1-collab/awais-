import React, { createContext, useContext, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useStudioData } from '../context/StudioDataContext';
import { DEFAULT_SITE_URL } from '../data/defaultContent';

export interface CollectedHeadData {
  title: string;
  description: string;
  noindex?: boolean;
  pathname: string;
  canonicalUrl?: string;
  ogImageUrl?: string;
  googleSiteVerification?: string;
  bingVerification?: string;
  jsonLd?: Record<string, any> | Array<Record<string, any>>;
}

export const HeadCollectorContext = createContext<{
  onHead?: (data: CollectedHeadData) => void;
} | null>(null);

interface PageHeadProps {
  title: string;
  description: string;
  noindex?: boolean;
  jsonLd?: Record<string, any> | Array<Record<string, any>>;
}

function setMetaTag(attrName: 'name' | 'property', attrValue: string, content: string) {
  let el = document.querySelector(`meta[${attrName}="${attrValue}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function removeMetaTag(attrName: 'name' | 'property', attrValue: string) {
  const el = document.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (el) el.remove();
}

export const PageHead: React.FC<PageHeadProps> = ({
  title,
  description,
  noindex = false,
  jsonLd,
}) => {
  const { pathname } = useLocation();
  const { settings } = useStudioData();
  const collector = useContext(HeadCollectorContext);

  const siteUrl = (
    import.meta.env.VITE_SITE_URL ||
    settings.siteUrl ||
    DEFAULT_SITE_URL
  ).replace(/\/+$/, '');
  const cleanPath = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
  const canonicalUrl = `${siteUrl}${cleanPath}`;
  const ogImageUrl = `${siteUrl}/og-image.png`;
  const googleSiteVerification = (
    import.meta.env.VITE_GOOGLE_SITE_VERIFICATION ||
    settings.googleSiteVerification ||
    ''
  ).trim();
  const bingVerification = (
    import.meta.env.VITE_BING_VERIFICATION ||
    settings.bingVerification ||
    ''
  ).trim();

  if (collector?.onHead) {
    collector.onHead({
      title,
      description,
      noindex,
      pathname: cleanPath,
      canonicalUrl,
      ogImageUrl,
      googleSiteVerification,
      bingVerification,
      jsonLd,
    });
  }

  useEffect(() => {
    document.title = title;
    setMetaTag('name', 'description', description);
    setMetaTag('property', 'og:title', title);
    setMetaTag('property', 'og:description', description);
    setMetaTag('property', 'og:url', canonicalUrl);
    setMetaTag('property', 'og:image', ogImageUrl);
    setMetaTag('property', 'og:image:width', '1200');
    setMetaTag('property', 'og:image:height', '630');
    setMetaTag('name', 'twitter:title', title);
    setMetaTag('name', 'twitter:description', description);
    setMetaTag('name', 'twitter:image', ogImageUrl);

    if (googleSiteVerification) {
      setMetaTag('name', 'google-site-verification', googleSiteVerification);
    } else {
      removeMetaTag('name', 'google-site-verification');
    }

    if (bingVerification) {
      setMetaTag('name', 'msvalidate.01', bingVerification);
    } else {
      removeMetaTag('name', 'msvalidate.01');
    }

    let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = canonicalUrl;

    let robots = document.querySelector('meta[name="robots"]') as HTMLMetaElement | null;
    if (noindex) {
      if (!robots) {
        robots = document.createElement('meta');
        robots.name = 'robots';
        document.head.appendChild(robots);
      }
      robots.content = 'noindex, nofollow';
    } else if (robots) {
      robots.remove();
    }

    const existingScript = document.getElementById('studio-jsonld');
    if (existingScript) existingScript.remove();

    if (jsonLd && !noindex) {
      const script = document.createElement('script');
      script.id = 'studio-jsonld';
      script.type = 'application/ld+json';
      script.text = JSON.stringify(jsonLd);
      document.head.appendChild(script);
    }

    return () => {
      const s = document.getElementById('studio-jsonld');
      if (s) s.remove();
    };
  }, [
    title,
    description,
    canonicalUrl,
    ogImageUrl,
    googleSiteVerification,
    bingVerification,
    noindex,
    jsonLd,
  ]);

  return null;
};
