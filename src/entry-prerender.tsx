import React, { Suspense } from 'react';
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
import { NotFoundPage, PrivacyPolicyPage, TermsPage } from './pages/LegalPages';

export interface PrerenderResult {
  html: string;
  head: CollectedHeadData;
}

const PrerenderFallback: React.FC = () => (
  <div className="min-h-[60dvh] flex items-center justify-center px-6 py-24">
    <div className="w-6 h-6 rounded-full border-2 border-[#E3E9F2] border-t-[#0B1F3A] animate-spin" />
  </div>
);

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
            <Suspense fallback={<PrerenderFallback />}>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/services" element={<ServicesPage />} />
                <Route path="/work" element={<WorkPage />} />
                <Route path="/work/:slug" element={<ProjectDetailPage />} />
                <Route path="/pricing" element={<PricingPage />} />
                <Route path="/process" element={<ProcessPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/privacy" element={<PrivacyPolicyPage />} />
                <Route path="/terms" element={<TermsPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </Suspense>
          </Layout>
        </StaticRouter>
      </HeadCollectorContext.Provider>
    </StudioDataProvider>,
  );

  return { html, head: collectedHead };
}
