import React, { createContext, useContext, useEffect } from 'react';
import { useLocation } from 'react-router-dom';

export interface CollectedHeadData {
  title: string;
  description: string;
  noindex?: boolean;
  pathname: string;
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

export const PageHead: React.FC<PageHeadProps> = ({
  title,
  description,
  noindex = false,
  jsonLd,
}) => {
  const { pathname } = useLocation();
  const collector = useContext(HeadCollectorContext);

  if (collector?.onHead) {
    collector.onHead({ title, description, noindex, pathname, jsonLd });
  }

  useEffect(() => {
    document.title = title;
    setMetaTag('name', 'description', description);
    setMetaTag('property', 'og:title', title);
    setMetaTag('property', 'og:description', description);
    setMetaTag('name', 'twitter:title', title);
    setMetaTag('name', 'twitter:description', description);

    const origin = window.location.origin;
    const canonicalUrl = `${origin}${pathname}`;
    setMetaTag('property', 'og:url', canonicalUrl);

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
  }, [title, description, pathname, noindex, jsonLd]);

  return null;
};
