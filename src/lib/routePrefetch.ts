import type React from 'react';

const prefetchedRoutes = new Set<string>();

export const loadHomePage = () => import('../pages/HomePage').then((m) => ({ default: m.HomePage }));
export const loadServicesPage = () => import('../pages/ServicesPage').then((m) => ({ default: m.ServicesPage }));
export const loadWorkPage = () => import('../pages/WorkPage').then((m) => ({ default: m.WorkPage }));
export const loadProjectDetailPage = () =>
  import('../pages/ProjectDetailPage').then((m) => ({ default: m.ProjectDetailPage }));
export const loadPricingPage = () => import('../pages/PricingPage').then((m) => ({ default: m.PricingPage }));
export const loadProcessPage = () => import('../pages/ProcessPage').then((m) => ({ default: m.ProcessPage }));
export const loadAboutPage = () => import('../pages/AboutPage').then((m) => ({ default: m.AboutPage }));
export const loadContactPage = () => import('../pages/ContactPage').then((m) => ({ default: m.ContactPage }));
export const loadLegalPages = () => import('../pages/LegalPages');
export const loadAdminPage = () => import('../pages/AdminPage').then((m) => ({ default: m.AdminPage }));

const resolvedModules = new Map<string, React.ComponentType<any>>();

export async function preloadComponent(key: string): Promise<void> {
  if (resolvedModules.has(key)) return;
  switch (key) {
    case '/': {
      const m = await loadHomePage();
      resolvedModules.set('/', m.default);
      return;
    }
    case '/services': {
      const m = await loadServicesPage();
      resolvedModules.set('/services', m.default);
      return;
    }
    case '/work': {
      const m = await loadWorkPage();
      resolvedModules.set('/work', m.default);
      return;
    }
    case '/work/:slug': {
      const m = await loadProjectDetailPage();
      resolvedModules.set('/work/:slug', m.default);
      return;
    }
    case '/pricing': {
      const m = await loadPricingPage();
      resolvedModules.set('/pricing', m.default);
      return;
    }
    case '/process': {
      const m = await loadProcessPage();
      resolvedModules.set('/process', m.default);
      return;
    }
    case '/about': {
      const m = await loadAboutPage();
      resolvedModules.set('/about', m.default);
      return;
    }
    case '/contact': {
      const m = await loadContactPage();
      resolvedModules.set('/contact', m.default);
      return;
    }
    case '/admin': {
      const m = await loadAdminPage();
      resolvedModules.set('/admin', m.default);
      return;
    }
    case '/legal':
    default: {
      const m = await loadLegalPages();
      resolvedModules.set('/privacy', m.PrivacyPolicyPage);
      resolvedModules.set('/terms', m.TermsPage);
      resolvedModules.set('/404', m.NotFoundPage);
      return;
    }
  }
}

export function getPreloadedComponent(key: string): React.ComponentType<any> | undefined {
  return resolvedModules.get(key);
}

export function normalizeRouteKey(to: string): string {
  const clean = to.split('?')[0].split('#')[0] || '/';
  if (clean === '/') return '/';
  if (clean.startsWith('/services')) return '/services';
  if (clean === '/work') return '/work';
  if (clean.startsWith('/work/')) return '/work/:slug';
  if (clean.startsWith('/pricing')) return '/pricing';
  if (clean.startsWith('/process')) return '/process';
  if (clean.startsWith('/about')) return '/about';
  if (clean.startsWith('/contact')) return '/contact';
  if (clean.startsWith('/privacy') || clean.startsWith('/terms')) return '/legal';
  if (clean.startsWith('/admin')) return '/admin';
  return '/legal';
}

export function prefetchRoute(to: string): Promise<unknown> {
  if (typeof window === 'undefined') return Promise.resolve();
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  if (conn?.saveData) return Promise.resolve();

  const key = normalizeRouteKey(to);
  if (prefetchedRoutes.has(key)) return Promise.resolve();
  prefetchedRoutes.add(key);

  return preloadComponent(key);
}

export function preloadRouteForPath(pathname: string): Promise<unknown> {
  const key = normalizeRouteKey(pathname);
  prefetchedRoutes.add(key);
  return preloadComponent(key);
}
