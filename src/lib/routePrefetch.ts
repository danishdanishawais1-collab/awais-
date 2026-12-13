const prefetchedRoutes = new Set<string>();

export const loadHomePage = () => import('../pages/HomePage');
export const loadServicesPage = () => import('../pages/ServicesPage');
export const loadWorkPage = () => import('../pages/WorkPage');
export const loadProjectDetailPage = () => import('../pages/ProjectDetailPage');
export const loadPricingPage = () => import('../pages/PricingPage');
export const loadProcessPage = () => import('../pages/ProcessPage');
export const loadAboutPage = () => import('../pages/AboutPage');
export const loadContactPage = () => import('../pages/ContactPage');
export const loadLandingPages = () => import('../pages/LandingPages');
export const loadLegalPages = () => import('../pages/LegalPages');
export const loadAdminPage = () => import('../pages/AdminPage');
export const loadAdminHealthPage = () => import('../pages/AdminHealthPage');

function normalizeRouteKey(to: string): string {
  const clean = to.split('?')[0].split('#')[0] || '/';
  if (clean === '/') return '/';
  if (clean.startsWith('/services')) return '/services';
  if (clean === '/work') return '/work';
  if (clean.startsWith('/work/')) return '/work/:slug';
  if (clean.startsWith('/pricing')) return '/pricing';
  if (clean.startsWith('/process')) return '/process';
  if (clean.startsWith('/about')) return '/about';
  if (clean.startsWith('/contact')) return '/contact';
  if (
    clean.startsWith('/logo-design') ||
    clean.startsWith('/brand-identity') ||
    clean.startsWith('/website-design-islamabad')
  ) {
    return '/landing';
  }
  if (clean.startsWith('/privacy') || clean.startsWith('/terms')) return '/legal';
  if (clean === '/admin/health') return '/admin/health';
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

  switch (key) {
    case '/':
      return loadHomePage();
    case '/services':
      return loadServicesPage();
    case '/work':
      return loadWorkPage();
    case '/work/:slug':
      return loadProjectDetailPage();
    case '/pricing':
      return loadPricingPage();
    case '/process':
      return loadProcessPage();
    case '/about':
      return loadAboutPage();
    case '/contact':
      return loadContactPage();
    case '/landing':
      return loadLandingPages();
    case '/admin/health':
      return loadAdminHealthPage();
    case '/admin':
      return loadAdminPage();
    case '/legal':
    default:
      return loadLegalPages();
  }
}

export function preloadRouteForPath(pathname: string): Promise<unknown> {
  return prefetchRoute(pathname);
}
