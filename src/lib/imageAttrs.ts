export interface ResponsiveImageMeta {
  src: string;
  srcSet?: string;
  sizes?: string;
  width: number;
  height: number;
}

const IMAGE_VARIANTS: Record<string, ResponsiveImageMeta> = {
  '/images/hero-monogram-880.webp': {
    src: '/images/hero-monogram-880.webp',
    srcSet: '/images/hero-monogram-480.webp 480w, /images/hero-monogram-880.webp 880w',
    sizes: '(max-width: 1023px) 90vw, 440px',
    width: 880,
    height: 880,
  },
  '/images/about-workspace-896.webp': {
    src: '/images/about-workspace-896.webp',
    srcSet: '/images/about-workspace-480.webp 480w, /images/about-workspace-896.webp 896w',
    sizes: '(max-width: 1023px) 92vw, 460px',
    width: 896,
    height: 1200,
  },
  '/images/work-stationery-960.webp': {
    src: '/images/work-stationery-960.webp',
    srcSet: '/images/work-stationery-480.webp 480w, /images/work-stationery-960.webp 960w',
    sizes: '(max-width: 767px) 92vw, (max-width: 1200px) 50vw, 660px',
    width: 960,
    height: 717,
  },
  '/images/work-packaging-960.webp': {
    src: '/images/work-packaging-960.webp',
    srcSet: '/images/work-packaging-480.webp 480w, /images/work-packaging-960.webp 960w',
    sizes: '(max-width: 767px) 92vw, 560px',
    width: 960,
    height: 717,
  },
  '/images/work-signage-960.webp': {
    src: '/images/work-signage-960.webp',
    srcSet: '/images/work-signage-480.webp 480w, /images/work-signage-960.webp 960w',
    sizes: '(max-width: 767px) 92vw, 560px',
    width: 960,
    height: 717,
  },
  '/images/work-ecommerce-960.webp': {
    src: '/images/work-ecommerce-960.webp',
    srcSet: '/images/work-ecommerce-480.webp 480w, /images/work-ecommerce-960.webp 960w',
    sizes: '(max-width: 767px) 92vw, 560px',
    width: 960,
    height: 717,
  },
  '/images/work-saas-960.webp': {
    src: '/images/work-saas-960.webp',
    srcSet: '/images/work-saas-480.webp 480w, /images/work-saas-960.webp 960w',
    sizes: '(max-width: 767px) 92vw, 560px',
    width: 960,
    height: 717,
  },
  '/images/work-brandbook-960.webp': {
    src: '/images/work-brandbook-960.webp',
    srcSet: '/images/work-brandbook-480.webp 480w, /images/work-brandbook-960.webp 960w',
    sizes: '(max-width: 767px) 92vw, 560px',
    width: 960,
    height: 717,
  },
};

export function getResponsiveImageAttrs(src: string, fallbackWidth = 960, fallbackHeight = 717): ResponsiveImageMeta {
  if (src && IMAGE_VARIANTS[src]) {
    return IMAGE_VARIANTS[src];
  }
  return {
    src,
    width: fallbackWidth,
    height: fallbackHeight,
  };
}
