import fs from 'fs';
import path from 'path';
import { pathToFileURL } from 'url';
import { DEFAULT_PORTFOLIO } from '../src/data/defaultContent';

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
    jsonLd?: Record<string, any> | Array<Record<string, any>>;
  },
): string {
  const safeTitle = escapeHtmlText(head.title);
  const safeDesc = escapeAttr(head.description);

  let out = template
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${safeTitle}</title>`)
    .replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="description" content="${safeDesc}" />`,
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
      /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:title" content="${escapeAttr(head.title)}" />`,
    )
    .replace(
      /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:description" content="${safeDesc}" />`,
    );

  const extraHeadTags: string[] = [];

  if (route === '/') {
    extraHeadTags.push(
      '<link rel="preload" as="image" href="/images/hero-monogram-880.webp" imagesrcset="/images/hero-monogram-480.webp 480w, /images/hero-monogram-880.webp 880w" imagesizes="(max-width: 1023px) 90vw, 440px" fetchpriority="high" />',
    );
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

async function run() {
  const distDir = path.resolve(process.cwd(), 'dist');
  const ssrEntryPath = path.resolve(process.cwd(), 'dist-ssr', 'entry-prerender.js');
  const indexPath = path.join(distDir, 'index.html');

  if (!fs.existsSync(indexPath)) {
    throw new Error('dist/index.html missing. Run vite build first.');
  }
  if (!fs.existsSync(ssrEntryPath)) {
    throw new Error('dist-ssr/entry-prerender.js missing. Run vite build --ssr first.');
  }

  const template = fs.readFileSync(indexPath, 'utf-8');

  // Preserve clean client-only SPA shell for /admin and dynamic fallback slugs
  const adminHtml = template
    .replace(
      /<title>[\s\S]*?<\/title>/i,
      '<title>Studio Admin | Awais Digital Studio</title>',
    )
    .replace('</head>', '  <meta name="robots" content="noindex, nofollow" />\n  </head>');
  fs.writeFileSync(path.join(distDir, 'admin.html'), adminHtml, 'utf-8');

  const ssrModule = await import(pathToFileURL(ssrEntryPath).href);
  const renderPublicRoute: (url: string) => {
    html: string;
    head: {
      title: string;
      description: string;
      noindex?: boolean;
      jsonLd?: Record<string, any> | Array<Record<string, any>>;
    };
  } = ssrModule.renderPublicRoute;

  const publicRoutes = [
    '/',
    '/services',
    '/work',
    ...DEFAULT_PORTFOLIO.map((p) => `/work/${p.slug}`),
    '/pricing',
    '/process',
    '/about',
    '/contact',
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
}

run().catch((err) => {
  console.error('[PRERENDER ERROR]:', err);
  process.exit(1);
});
