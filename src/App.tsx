import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { StudioDataProvider } from './context/StudioDataContext';
import { Layout } from './components/Layout';
import {
  getPreloadedComponent,
  loadAboutPage,
  loadAdminPage,
  loadContactPage,
  loadHomePage,
  loadLegalPages,
  loadPricingPage,
  loadProcessPage,
  loadProjectDetailPage,
  loadServicesPage,
  loadWorkPage,
} from './lib/routePrefetch';

function createHydrationSafeRoute(
  cacheKey: string,
  loader: () => Promise<{ default: React.ComponentType<any> }>,
): React.FC {
  const LazyComp = lazy(loader);
  return () => {
    const Preloaded = getPreloadedComponent(cacheKey);
    if (Preloaded) {
      return <Preloaded />;
    }
    return <LazyComp />;
  };
}

const HomePage = createHydrationSafeRoute('/', loadHomePage);
const ServicesPage = createHydrationSafeRoute('/services', loadServicesPage);
const WorkPage = createHydrationSafeRoute('/work', loadWorkPage);
const ProjectDetailPage = createHydrationSafeRoute('/work/:slug', loadProjectDetailPage);
const PricingPage = createHydrationSafeRoute('/pricing', loadPricingPage);
const ProcessPage = createHydrationSafeRoute('/process', loadProcessPage);
const AboutPage = createHydrationSafeRoute('/about', loadAboutPage);
const ContactPage = createHydrationSafeRoute('/contact', loadContactPage);
const AdminPage = createHydrationSafeRoute('/admin', loadAdminPage);
const PrivacyPolicyPage = createHydrationSafeRoute('/privacy', () =>
  loadLegalPages().then((m) => ({ default: m.PrivacyPolicyPage })),
);
const TermsPage = createHydrationSafeRoute('/terms', () =>
  loadLegalPages().then((m) => ({ default: m.TermsPage })),
);
const NotFoundPage = createHydrationSafeRoute('/404', () =>
  loadLegalPages().then((m) => ({ default: m.NotFoundPage })),
);

const RouteFallback: React.FC = () => (
  <div className="min-h-[60dvh] flex items-center justify-center px-6 py-24">
    <div className="w-6 h-6 rounded-full border-2 border-[#E3E9F2] border-t-[#0B1F3A] animate-spin" />
  </div>
);

export default function App() {
  return (
    <StudioDataProvider>
      <BrowserRouter>
        <Routes>
          {/* Standalone private admin route (client-only, never prerendered) */}
          <Route
            path="/admin"
            element={
              <Suspense fallback={<RouteFallback />}>
                <AdminPage />
              </Suspense>
            }
          />

          {/* Public studio routes sharing Header and Footer */}
          <Route
            path="*"
            element={
              <Layout>
                <Suspense fallback={<RouteFallback />}>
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
            }
          />
        </Routes>
      </BrowserRouter>
    </StudioDataProvider>
  );
}
