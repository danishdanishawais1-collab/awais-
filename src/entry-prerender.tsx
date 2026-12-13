import React from 'react';
import { renderToString } from 'react-dom/server';
import { Route, Routes, StaticRouter } from 'react-router-dom';
import { StudioDataProvider } from './context/StudioDataContext';
import { Layout } from './components/Layout';
import { CollectedHeadData, HeadCollectorContext } from './components/PageHead';
import { HomePage } from './pages/HomePage';
import { ServicesPage } from './pages/ServicesPage';
import { WorkPage } from './pages/WorkPage';
import { ProjectDetailPage } from './pages/ProjectDetailPage';
import { PricingPage } from './pages/PricingPage';
import { ProcessPage } from './pages/ProcessPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import {
  BrandIdentityPage,
  LogoDesignPage,
  WebsiteDesignIslamabadPage,
} from './pages/LandingPages';
import { NotFoundPage, PrivacyPolicyPage, TermsPage } from './pages/LegalPages';

export interface PrerenderResult {
  html: string;
  head: CollectedHeadData;
}

export function renderPublicRoute(url: string): PrerenderResult {
  let collectedHead: CollectedHeadData = {
    title: 'Awais Digital Studio | Logos and Websites for Small Businesses',
    description:
      'Independent design and web studio in Islamabad, Pakistan, crafting logos, brand identities, and custom websites for clients worldwide.',
    pathname: url,
  };

  const html = renderToString(
    <StudioDataProvider>
      <HeadCollectorContext.Provider
        value={{
          onHead: (data) => {
            collectedHead = data;
          },
        }}
      >
        <StaticRouter location={url}>
          <Layout>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/services" element={<ServicesPage />} />
              <Route path="/work" element={<WorkPage />} />
              <Route path="/work/:slug" element={<ProjectDetailPage />} />
              <Route path="/pricing" element={<PricingPage />} />
              <Route path="/process" element={<ProcessPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/logo-design" element={<LogoDesignPage />} />
              <Route path="/brand-identity" element={<BrandIdentityPage />} />
              <Route
                path="/website-design-islamabad"
                element={<WebsiteDesignIslamabadPage />}
              />
              <Route path="/privacy" element={<PrivacyPolicyPage />} />
              <Route path="/terms" element={<TermsPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Layout>
        </StaticRouter>
      </HeadCollectorContext.Provider>
    </StudioDataProvider>,
  );

  return { html, head: collectedHead };
}
