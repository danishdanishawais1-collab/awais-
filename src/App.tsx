import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { StudioDataProvider } from './context/StudioDataContext';
import { Layout } from './components/Layout';
import {
  loadAboutPage,
  loadAdminHealthPage,
  loadAdminPage,
  loadContactPage,
  loadHomePage,
  loadLandingPages,
  loadLegalPages,
  loadPricingPage,
  loadProcessPage,
  loadProjectDetailPage,
  loadServicesPage,
  loadWorkPage,
} from './lib/routePrefetch';

const HomePage = lazy(() => loadHomePage().then((m) => ({ default: m.HomePage })));
const ServicesPage = lazy(() => loadServicesPage().then((m) => ({ default: m.ServicesPage })));
const WorkPage = lazy(() => loadWorkPage().then((m) => ({ default: m.WorkPage })));
const ProjectDetailPage = lazy(() =>
  loadProjectDetailPage().then((m) => ({ default: m.ProjectDetailPage })),
);
const PricingPage = lazy(() => loadPricingPage().then((m) => ({ default: m.PricingPage })));
const ProcessPage = lazy(() => loadProcessPage().then((m) => ({ default: m.ProcessPage })));
const AboutPage = lazy(() => loadAboutPage().then((m) => ({ default: m.AboutPage })));
const ContactPage = lazy(() => loadContactPage().then((m) => ({ default: m.ContactPage })));
const LogoDesignPage = lazy(() =>
  loadLandingPages().then((m) => ({ default: m.LogoDesignPage })),
);
const BrandIdentityPage = lazy(() =>
  loadLandingPages().then((m) => ({ default: m.BrandIdentityPage })),
);
const WebsiteDesignIslamabadPage = lazy(() =>
  loadLandingPages().then((m) => ({ default: m.WebsiteDesignIslamabadPage })),
);
const AdminPage = lazy(() => loadAdminPage().then((m) => ({ default: m.AdminPage })));
const AdminHealthPage = lazy(() =>
  loadAdminHealthPage().then((m) => ({ default: m.AdminHealthPage })),
);
const PrivacyPolicyPage = lazy(() =>
  loadLegalPages().then((m) => ({ default: m.PrivacyPolicyPage })),
);
const TermsPage = lazy(() => loadLegalPages().then((m) => ({ default: m.TermsPage })));
const NotFoundPage = lazy(() => loadLegalPages().then((m) => ({ default: m.NotFoundPage })));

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
          {/* Standalone private admin routes (client-only, never prerendered) */}
          <Route
            path="/admin"
            element={
              <Suspense fallback={<RouteFallback />}>
                <AdminPage />
              </Suspense>
            }
          />
          <Route
            path="/admin/health"
            element={
              <Suspense fallback={<RouteFallback />}>
                <AdminHealthPage />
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
                </Suspense>
              </Layout>
            }
          />
        </Routes>
      </BrowserRouter>
    </StudioDataProvider>
  );
}
