import fs from 'fs';
import path from 'path';
import { pathToFileURL } from 'url';
import { DEFAULT_PORTFOLIO, DEFAULT_SITE_URL } from '../src/data/defaultContent';

const SITE_URL = (
  process.env.SITE_URL ||
  process.env.VITE_SITE_URL ||
  DEFAULT_SITE_URL
).replace(/\/+$/, '');

function escapeAttr(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeHtmlText(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function applyRouteHead(
  template: string,
  route: string,
  head: {
    title: string;
    description: string;
    noindex?: boolean;
    googleSiteVerification?: string;
    bingVerification?: string;
    jsonLd?: Record<string, any> | Array<Record<string, any>>;
  },
): string {
  const safeTitle = escapeHtmlText(head.title);
  const safeDesc = escapeAttr(head.description);
  const canonicalUrl = route === '/' ? `${SITE_URL}/` : `${SITE_URL}${route}`;
  const ogImageUrl = `${SITE_URL}/og-image.png`;

  let out = template
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${safeTitle}</title>`)
    .replace(
      /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
      head.noindex ? '' : `<link rel="canonical" href="${escapeAttr(canonicalUrl)}" />`,
    )
    .replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="description" content="${safeDesc}" />`,
    )
    .replace(
      /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:url" content="${escapeAttr(canonicalUrl)}" />`,
    )
    .replace(
      /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:title" content="${escapeAttr(head.title)}" />`,
    )
    .replace(
      /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:description" content="${safeDesc}" />`,
    )
    .replace(
      /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:image" content="${escapeAttr(ogImageUrl)}" />`,
    )
    .replace(
      /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:title" content="${escapeAttr(head.title)}" />`,
    )
    .replace(
      /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:description" content="${safeDesc}" />`,
    )
    .replace(
      /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:image" content="${escapeAttr(ogImageUrl)}" />`,
    );

  const extraHeadTags: string[] = [];

  if (route === '/') {
    extraHeadTags.push(
      '<link rel="preload" as="image" href="/images/hero-monogram-880.webp" imagesrcset="/images/hero-monogram-480.webp 480w, /images/hero-monogram-880.webp 880w" imagesizes="(max-width: 1023px) 90vw, 440px" fetchpriority="high" />',
    );
  }

  const googleToken = (
    process.env.VITE_GOOGLE_SITE_VERIFICATION ||
    head.googleSiteVerification ||
    ''
  ).trim();
  if (googleToken && !head.noindex) {
    extraHeadTags.push(
      `<meta name="google-site-verification" content="${escapeAttr(googleToken)}" />`,
    );
  }

  const bingToken = (
    process.env.VITE_BING_VERIFICATION ||
    head.bingVerification ||
    ''
  ).trim();
  if (bingToken && !head.noindex) {
    extraHeadTags.push(`<meta name="msvalidate.01" content="${escapeAttr(bingToken)}" />`);
  }

  if (head.noindex) {
    extraHeadTags.push('<meta name="robots" content="noindex, nofollow" />');
  }

  if (head.jsonLd && !head.noindex) {
    const json = JSON.stringify(head.jsonLd).replace(/</g, '\\u003c');
    extraHeadTags.push(`<script id="studio-jsonld" type="application/ld+json">${json}</script>`);
  }

  if (extraHeadTags.length > 0) {
    out = out.replace('</head>', `  ${extraHeadTags.join('\n    ')}\n  </head>`);
  }

  return out;
}

async function fetchPublishedCaseStudySlugs(): Promise<string[]> {
  const defaultSlugs = DEFAULT_PORTFOLIO.map((p) => p.slug);
  const b64 = (process.env.FIREBASE_SERVICE_ACCOUNT_BASE64 || '').trim();
  if (!b64) return defaultSlugs;

  try {
    const { cert, getApps, initializeApp } = await import('firebase-admin/app');
    const { getFirestore } = await import('firebase-admin/firestore');
    const jsonStr = Buffer.from(b64, 'base64').toString('utf-8');
    const cred = JSON.parse(jsonStr);
    const app =
      getApps().length > 0 ? getApps()[0]! : initializeApp({ credential: cert(cred) });
    const dbId =
      (process.env.VITE_FIREBASE_DATABASE_ID || '').trim() ||
      'ai-studio-awaisdigitalstud-af229569-fdc3-4250-b714-91e51492e3c8';
    const db = dbId && dbId !== '(default)' ? getFirestore(app, dbId) : getFirestore(app);
    const snap = await db.collection('projects_showcase').limit(100).get();
    if (snap.empty) return defaultSlugs;
    const slugs = snap.docs
      .map((d) => String(d.data()?.slug || '').trim())
      .filter(Boolean);
    return Array.from(new Set([...defaultSlugs, ...slugs]));
  } catch {
    return defaultSlugs;
  }
}

function generateSitemapXml(caseStudySlugs: string[]): string {
  const entries: Array<{ loc: string; priority: string }> = [
    { loc: `${SITE_URL}/`, priority: '1.0' },
    { loc: `${SITE_URL}/services`, priority: '0.9' },
    { loc: `${SITE_URL}/work`, priority: '0.9' },
    { loc: `${SITE_URL}/pricing`, priority: '0.9' },
    { loc: `${SITE_URL}/process`, priority: '0.8' },
    { loc: `${SITE_URL}/about`, priority: '0.8' },
    { loc: `${SITE_URL}/contact`, priority: '0.9' },
    { loc: `${SITE_URL}/logo-design`, priority: '0.8' },
    { loc: `${SITE_URL}/brand-identity`, priority: '0.8' },
    { loc: `${SITE_URL}/website-design-islamabad`, priority: '0.8' },
    ...caseStudySlugs.map((slug) => ({
      loc: `${SITE_URL}/work/${slug}`,
      priority: '0.7',
    })),
    { loc: `${SITE_URL}/privacy`, priority: '0.3' },
    { loc: `${SITE_URL}/terms`, priority: '0.3' },
  ];

  const today = new Date().toISOString().slice(0, 10);
  const urlLines = entries
    .map(
      (e) =>
        `  <url><loc>${escapeHtmlText(e.loc)}</loc><lastmod>${today}</lastmod><priority>${e.priority}</priority></url>`,
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urlLines}\n</urlset>\n`;
}

function generateRobotsTxt(): string {
  return `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api\n\nSitemap: ${SITE_URL}/sitemap.xml\n`;
}

async function run() {
  const distDir = path.resolve(process.cwd(), 'dist');
  const publicDir = path.resolve(process.cwd(), 'public');
  const ssrEntryPath = path.resolve(process.cwd(), 'dist-ssr', 'entry-prerender.js');
  const indexPath = path.join(distDir, 'index.html');

  if (!fs.existsSync(indexPath)) {
    throw new Error('dist/index.html missing. Run vite build first.');
  }
  if (!fs.existsSync(ssrEntryPath)) {
    throw new Error('dist-ssr/entry-prerender.js missing. Run vite build --ssr first.');
  }

  const template = fs.readFileSync(indexPath, 'utf-8');

  // Preserve clean client-only SPA shell for /admin, /admin/health, and dynamic fallback slugs
  const adminHtml = template
    .replace(
      /<title>[\s\S]*?<\/title>/i,
      '<title>Studio Admin | Awais Digital Studio</title>',
    )
    .replace(/<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i, '')
    .replace('</head>', '  <meta name="robots" content="noindex, nofollow" />\n  </head>');
  fs.writeFileSync(path.join(distDir, 'admin.html'), adminHtml, 'utf-8');

  const ssrModule = await import(pathToFileURL(ssrEntryPath).href);
  const renderPublicRoute: (url: string) => {
    html: string;
    head: {
      title: string;
      description: string;
      noindex?: boolean;
      googleSiteVerification?: string;
      bingVerification?: string;
      jsonLd?: Record<string, any> | Array<Record<string, any>>;
    };
  } = ssrModule.renderPublicRoute;

  const caseStudySlugs = await fetchPublishedCaseStudySlugs();

  const publicRoutes = [
    '/',
    '/services',
    '/work',
    ...DEFAULT_PORTFOLIO.map((p) => `/work/${p.slug}`),
    '/pricing',
    '/process',
    '/about',
    '/contact',
    '/logo-design',
    '/brand-identity',
    '/website-design-islamabad',
    '/privacy',
    '/terms',
    '/404',
  ];

  for (const route of publicRoutes) {
    const { html, head } = renderPublicRoute(route);
    let pageHtml = applyRouteHead(template, route, head);
    pageHtml = pageHtml.replace('<div id="root"></div>', `<div id="root">${html}</div>`);

    let outFile: string;
    if (route === '/') {
      outFile = path.join(distDir, 'index.html');
    } else if (route === '/404') {
      outFile = path.join(distDir, '404.html');
    } else {
      const subDir = path.join(distDir, route.replace(/^\//, ''));
      fs.mkdirSync(subDir, { recursive: true });
      outFile = path.join(subDir, 'index.html');
    }

    fs.writeFileSync(outFile, pageHtml, 'utf-8');
    const kb = (Buffer.byteLength(pageHtml, 'utf-8') / 1024).toFixed(1);
    console.log(`[PRERENDER] ${route.padEnd(36)} -> ${path.relative(distDir, outFile)} (${kb} kB)`);
  }

  // Write fresh sitemap.xml and robots.txt using SITE_URL
  const sitemapXml = generateSitemapXml(caseStudySlugs);
  const robotsTxt = generateRobotsTxt();
  fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemapXml, 'utf-8');
  fs.writeFileSync(path.join(distDir, 'robots.txt'), robotsTxt, 'utf-8');
  if (fs.existsSync(publicDir)) {
    fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), sitemapXml, 'utf-8');
    fs.writeFileSync(path.join(publicDir, 'robots.txt'), robotsTxt, 'utf-8');
  }
  console.log(`[SEO] Generated sitemap.xml (${caseStudySlugs.length} case studies) and robots.txt for ${SITE_URL}`);
}

run().catch((err) => {
  console.error('[PRERENDER ERROR]:', err);
  process.exit(1);
});
