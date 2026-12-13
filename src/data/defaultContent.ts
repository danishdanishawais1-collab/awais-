import {
  FaqItem,
  KnowledgeDoc,
  PortfolioItem,
  ServiceItem,
  ServicePackage,
  StudioSettings,
  Testimonial,
} from '../types';

export const DEFAULT_SITE_URL = 'https://www.awaisdigitalstudio.com';

const stationeryImg = '/images/work-stationery-960.webp';
const packagingImg = '/images/work-packaging-960.webp';
const signageImg = '/images/work-signage-960.webp';
const ecommerceImg = '/images/work-ecommerce-960.webp';
const saasImg = '/images/work-saas-960.webp';
const brandBookImg = '/images/work-brandbook-960.webp';

export const DEFAULT_SETTINGS: StudioSettings = {
  studioName: 'Awais Digital Studio',
  tagline: 'Logos and websites for small businesses that want to look as good as they work.',
  siteUrl: DEFAULT_SITE_URL,
  email: 'danishdanishawais1@gmail.com',
  notifyEmails: 'danishdanishawais1@gmail.com',
  visitorConfirmationEnabled: true,
  phone: '+92 333 6343580',
  whatsapp: '+92 333 6343580',
  address: 'Blue Area, Islamabad, Pakistan',
  fiverrUrl: 'https://www.fiverr.com/',
  linkedinUrl: '',
  githubUrl: '',
  instagramUrl: '',
  behanceUrl: '',
  pinterestUrl: '',
  logoUrl: '',
  founderPhotoUrl: '',
  analyticsEnabled: false,
  analyticsId: '',
  exchangeRatePKR: 280,
  googleSiteVerification: '',
  bingVerification: '',
  chatEnabled: true,
  chatModel: 'claude-haiku-5-5',
  chatGreeting:
    'Hello. Ask me about logo design, custom websites, starting prices, or how projects work at Awais Digital Studio.',
  chatQuickReplies: [
    'Logo design pricing',
    'Website cost',
    'How does the process work?',
  ],
  chatDailyCap: 300,
  chatHourlyLimit: 20,
  turnstileSiteKey: '',
  seoPages: {
    '/': {
      title: 'Awais Digital Studio | Logos and Websites for Small Businesses',
      description:
        'Independent design and web studio in Islamabad, Pakistan, crafting clear logos, brand identities, and websites for clients worldwide.',
    },
    '/services': {
      title: 'Services | Awais Digital Studio',
      description:
        'Logo and brand identity design, custom websites, WordPress, online stores, and ongoing website care with clear timelines and starting prices.',
    },
    '/work': {
      title: 'Work | Awais Digital Studio',
      description:
        'Selected brand identity, website, and online store projects from Awais Digital Studio.',
    },
    '/pricing': {
      title: 'Pricing | Awais Digital Studio',
      description:
        'Three straightforward project packages starting at $450 USD with clear deliverables and timelines.',
    },
    '/process': {
      title: 'Process | Awais Digital Studio',
      description:
        'Six clear steps from our first conversation to launch day, with direct communication throughout.',
    },
    '/about': {
      title: 'About | Awais Digital Studio',
      description:
        'Meet Awais, an independent designer and web developer based in Islamabad, Pakistan working directly with small businesses worldwide.',
    },
    '/contact': {
      title: 'Contact | Awais Digital Studio',
      description:
        'Start a project or ask a question. Reach Awais Digital Studio by form, email, or WhatsApp.',
    },
    '/logo-design': {
      title: 'Custom Logo Design for Small Businesses | Awais Digital Studio',
      description:
        'Clean, original logo design starting at $250 USD with vector source files, typography pairing, and fast 1-2 week delivery.',
    },
    '/brand-identity': {
      title: 'Brand Identity Design & Stationery | Awais Digital Studio',
      description:
        'Cohesive brand identity systems including logo marks, colors, fonts, business cards, and social kits for growing businesses.',
    },
    '/website-design-islamabad': {
      title: 'Website Design in Islamabad & Worldwide | Awais Digital Studio',
      description:
        'Mobile-ready custom business websites and online stores built in Islamabad, Pakistan for local and international clients.',
    },
  },
};

export const DEFAULT_SERVICES: ServiceItem[] = [
  {
    id: 'srv_brand_identity',
    slug: 'brand-identity-design',
    title: 'Logo & Brand Identity Design',
    category: 'Brand Design',
    shortDesc:
      'Original logos, color palettes, typography, and print-ready stationery that give your business a clear visual voice.',
    fullDesc:
      'Your logo is often the first thing a customer notices. I design clean, recognizable marks that work just as well on a small phone screen as they do on packaging or signage, paired with simple rules your team can actually follow.',
    features: [
      'Original vector files (AI, SVG, PDF, PNG)',
      'Color palette and typography pairing',
      'Business cards and letterhead layout',
      'Social media profile and banner kit',
      'Full commercial ownership upon final payment',
    ],
    timeline: '1-2 weeks',
    startingPriceUSD: 250,
    featured: true,
    order: 1,
    active: true,
  },
  {
    id: 'srv_web_dev',
    slug: 'website-design-development',
    title: 'Custom Website Design & Development',
    category: 'Web Development',
    shortDesc:
      'Thoughtfully designed, mobile-ready websites built in clean React or TypeScript to turn visitors into real inquiries.',
    fullDesc:
      'I design and write the code for every page by hand so your site loads quickly, reads comfortably on phones and desktops, and guides visitors clearly toward contacting you.',
    features: [
      'Responsive layouts tested across phones and desktops',
      'Clear structure and readable typography',
      'Search-friendly semantic HTML and metadata',
      'Contact forms with email and WhatsApp alerts',
      'Clean codebase you own completely',
    ],
    timeline: '1-2 weeks',
    startingPriceUSD: 450,
    featured: true,
    order: 2,
    active: true,
  },
  {
    id: 'srv_ecommerce',
    slug: 'ecommerce-development',
    title: 'E-commerce Online Stores',
    category: 'Online Stores',
    shortDesc:
      'Straightforward online shops with mobile checkout, order tracking, and local or international payment options.',
    fullDesc:
      'Sell your products online without making shoppers jump through hoops. I set up product catalogs, clear filtering, and reliable checkout supporting Stripe, bank transfers, and Cash on Delivery.',
    features: [
      'Clear mobile shopping and cart flow',
      'Stripe, bank transfer, and Cash on Delivery setup',
      'Order management and stock tracking',
      'Automated email order notifications',
      'Training walkthrough for adding new products',
    ],
    timeline: '2-3 weeks',
    startingPriceUSD: 750,
    featured: true,
    order: 3,
    active: true,
  },
  {
    id: 'srv_wordpress',
    slug: 'wordpress-development',
    title: 'WordPress Business Websites',
    category: 'CMS Solutions',
    shortDesc:
      'Clean WordPress sites built without heavy page builders, making it easy for your team to update text and photos.',
    fullDesc:
      'When your team wants to publish articles or update pages themselves, WordPress is a practical choice. I build light custom themes using native blocks so the site stays fast and dependable.',
    features: [
      'Custom block-based theme layout',
      'Optional WooCommerce storefront setup',
      'On-page SEO structure and caching',
      'Automated backup schedule',
      'English and Urdu content support',
    ],
    timeline: '1-2 weeks',
    startingPriceUSD: 350,
    featured: false,
    order: 4,
    active: true,
  },
  {
    id: 'srv_ui_ux',
    slug: 'ui-ux-design',
    title: 'UI/UX Design & Prototyping',
    category: 'Interface Design',
    shortDesc:
      'Clickable Figma layouts and screen flows prepared before any code is written, so every detail feels settled early.',
    fullDesc:
      'Good software starts with clear thinking. I map out user flows, design clean mobile and desktop screens in Figma, and prepare organized specs ready for your development team.',
    features: [
      'Clickable Figma prototype for review',
      'Desktop and mobile screen layouts',
      'Reusable button and form component set',
      'Developer-ready spacing and asset export',
      'Collaborative feedback rounds',
    ],
    timeline: '1-2 weeks',
    startingPriceUSD: 390,
    featured: false,
    order: 5,
    active: true,
  },
  {
    id: 'srv_maintenance',
    slug: 'website-maintenance-optimization',
    title: 'Website Care & Speed Optimization',
    category: 'Support & Care',
    shortDesc:
      'Monthly updates, backups, security checks, and quick fixes so your website stays reliable after launch.',
    fullDesc:
      'Websites need steady care once they are live. I handle plugin or package updates, scheduled cloud backups, speed checks, and small text or image updates whenever you message.',
    features: [
      'Core Web Vitals and image optimization',
      'Scheduled backups and uptime checks',
      'Framework and security updates',
      'Small monthly content edits included',
      'Direct WhatsApp support line',
    ],
    timeline: 'Monthly',
    startingPriceUSD: 120,
    featured: false,
    order: 6,
    active: true,
  },
];

export const DEFAULT_PACKAGES: ServicePackage[] = [
  {
    id: 'pkg_starter',
    name: 'Essential Launch',
    summary: 'For solo founders or local businesses needing a clear, trustworthy web presence fast.',
    priceUSD: 450,
    pricePKR: 126000,
    timeline: '1-2 weeks',
    revisions: '3 revision rounds',
    popular: false,
    order: 1,
    deliverables: [
      'Up to 5 custom responsive pages',
      'Mobile and tablet layout polish',
      'Contact form with email and WhatsApp alerts',
      'Page titles, descriptions, and Open Graph setup',
      'SSL setup and launch support',
      '30 days of post-launch help',
    ],
  },
  {
    id: 'pkg_business',
    name: 'Business Pro Growth',
    summary: 'For growing teams that need brand polish, CMS editing, or multilingual pages.',
    priceUSD: 950,
    pricePKR: 266000,
    timeline: '2-3 weeks',
    revisions: '5 revision rounds',
    popular: true,
    order: 2,
    deliverables: [
      'Up to 12 custom pages or CMS setup',
      'Refined scroll and hover motion',
      'Bilingual support (English, Urdu, or Arabic)',
      'Structured data and SEO configuration',
      'Lead form with WhatsApp direct hand-off',
      'Analytics setup on your domain',
      '60 days of post-launch technical support',
    ],
  },
  {
    id: 'pkg_custom',
    name: 'Custom',
    summary: 'For businesses combining a full brand identity with a custom web app or online store.',
    priceUSD: 1950,
    pricePKR: 546000,
    timeline: '3-5 weeks',
    revisions: 'Milestone-based reviews',
    popular: false,
    order: 3,
    deliverables: [
      'Full custom web application or online store',
      'Complete logo and brand identity package',
      'Stripe, bank transfer, or local payment setup',
      'Admin panel for managing your own content',
      'Accessibility and mobile speed testing',
      'Handover walkthrough and documentation',
      '90 days of priority support',
    ],
  },
];

export const DEFAULT_PORTFOLIO: PortfolioItem[] = [
  {
    id: 'port_andersen',
    slug: 'andersen-co-brand-identity',
    title: 'Andersen & Co. Visual Identity',
    category: 'Logo & Brand',
    client: 'Andersen & Co. (Concept Placeholder)',
    year: '2026',
    mockupType: 'business-card',
    deliverables: ['Monogram Mark', 'Business Card Suite', 'Brand Guidelines Book'],
    problem:
      'An independent consultancy needed a calm, credible visual system that felt tactile on printed cotton stationery and crisp on digital documents.',
    whatIDid:
      'Designed an interlocking serif monogram, paired deep navy with crisp off-white paper stocks, and compiled a concise 24-page usage guide.',
    result: 'Placeholder case study ready to be replaced with your client work in the admin panel.',
    image: stationeryImg,
    gallery: [stationeryImg, brandBookImg],
    isPlaceholder: true,
    featured: true,
    order: 1,
  },
  {
    id: 'port_aruna',
    slug: 'aruna-botanical-packaging',
    title: 'Aruna Botanical Packaging & Mark',
    category: 'Logo & Brand',
    client: 'Aruna Skincare (Concept Placeholder)',
    year: '2026',
    mockupType: 'packaging',
    deliverables: ['Botanical Emblem', 'Rigid Box Packaging', 'Bottle Label System'],
    problem:
      'A small-batch skincare founder wanted packaging that stood out calmly on retail shelves without loud colors or crowded labels.',
    whatIDid:
      'Created a minimal botanical crescent mark, clear ingredient hierarchy in serif and sans type, and print-ready dielines for boxes and glass dropper bottles.',
    result: 'Placeholder case study ready to be replaced with your client work in the admin panel.',
    image: packagingImg,
    gallery: [packagingImg, signageImg],
    isPlaceholder: true,
    featured: true,
    order: 2,
  },
  {
    id: 'port_arthur',
    slug: 'arthur-co-online-boutique',
    title: 'Arthur & Co. Online Store',
    category: 'E-commerce',
    client: 'Arthur & Co. (Concept Placeholder)',
    year: '2026',
    mockupType: 'browser',
    deliverables: ['Storefront Design', 'Mobile Checkout Flow', 'Product Filtering'],
    problem:
      'A boutique goods seller needed an uncluttered online shop where product photography leads and mobile shoppers can check out in a few taps.',
    whatIDid:
      'Built a clean editorial product grid, distraction-free product pages, and a single-page checkout flow tailored for phones and tablets.',
    result: 'Placeholder case study ready to be replaced with your client work in the admin panel.',
    image: ecommerceImg,
    gallery: [ecommerceImg],
    isPlaceholder: true,
    featured: true,
    order: 3,
  },
  {
    id: 'port_aelia',
    slug: 'aelia-boutique-signage',
    title: 'Aelia Boutique Storefront Sign',
    category: 'Logo & Brand',
    client: 'Aelia Boutique (Concept Placeholder)',
    year: '2026',
    mockupType: 'signage',
    deliverables: ['Wordmark Design', 'Storefront Blade Sign', 'Print Collateral'],
    problem:
      'A neighborhood clothing boutique needed a physical exterior sign and wordmark that felt timeless against pale limestone architecture.',
    whatIDid:
      'Crafted a balanced serif wordmark set on matte navy aluminum with brushed steel brackets, legible from down the street.',
    result: 'Placeholder case study ready to be replaced with your client work in the admin panel.',
    image: signageImg,
    gallery: [signageImg, stationeryImg],
    isPlaceholder: true,
    featured: false,
    order: 4,
  },
  {
    id: 'port_aetherial',
    slug: 'aetherial-studio-monogram',
    title: 'Aetherial Architectural Identity',
    category: 'Logo & Brand',
    client: 'Aetherial Studio (Concept Placeholder)',
    year: '2026',
    mockupType: 'business-card',
    deliverables: ['Geometric Monogram', 'Typography Specimen', 'Stationery Pack'],
    problem:
      'An interior architecture practice wanted an identity rooted in line weight and proportion rather than bright decorative colors.',
    whatIDid:
      'Built a geometric A-monogram system, foil-stamped business cards, and structured grid layouts for client proposals.',
    result: 'Placeholder case study ready to be replaced with your client work in the admin panel.',
    image: brandBookImg,
    gallery: [brandBookImg, stationeryImg],
    isPlaceholder: true,
    featured: false,
    order: 5,
  },
  {
    id: 'port_aura',
    slug: 'aura-metrics-web-app',
    title: 'Aura Metrics Web Application',
    category: 'Websites',
    client: 'Aura Cloud (Concept Placeholder)',
    year: '2026',
    mockupType: 'browser',
    deliverables: ['Web App Interface', 'Responsive Tables', 'Design System'],
    problem:
      'A finance team needed a clear web dashboard to monitor recurring revenue and channel performance without visual clutter.',
    whatIDid:
      'Designed modular metric views with tabular numbers, keyboard navigation, and clear visual contrast across desktop and tablet screens.',
    result: 'Placeholder case study ready to be replaced with your client work in the admin panel.',
    image: saasImg,
    gallery: [saasImg],
    isPlaceholder: true,
    featured: false,
    order: 6,
  },
];

export const DEFAULT_TESTIMONIALS: Testimonial[] = [
  {
    id: 'test_1',
    name: 'Tariq Mahmood',
    role: 'Founder',
    company: 'Retail Client (Placeholder)',
    quote:
      'Awais listened closely to what our shop needed and delivered a clean logo and storefront without any back-and-forth confusion.',
    serviceUsed: 'Logo & Online Store',
    isPlaceholder: true,
    approved: true,
    order: 1,
  },
  {
    id: 'test_2',
    name: 'Dr. Shahbaz Alam',
    role: 'Managing Director',
    company: 'Clinic Partner (Placeholder)',
    quote:
      'Everything was explained in plain language from day one. Our patients now find clinic hours and book appointments easily on their phones.',
    serviceUsed: 'Custom Website',
    isPlaceholder: true,
    approved: true,
    order: 2,
  },
  {
    id: 'test_3',
    name: 'Sarah Jenkins',
    role: 'Owner',
    company: 'Independent Studio (Placeholder)',
    quote:
      'Working across time zones felt effortless. Sketches arrived on schedule, and the final files were organized and ready for print.',
    serviceUsed: 'Brand Identity',
    isPlaceholder: true,
    approved: true,
    order: 3,
  },
];

export const DEFAULT_FAQS: FaqItem[] = [
  {
    id: 'faq_1',
    question: 'How do payments work for international and Pakistani clients?',
    answer:
      'Projects start with a 50% deposit before design begins and 50% upon final approval before files or domain launch. I accept Wise, Payoneer, Stripe, and local Pakistani bank transfers.',
    order: 1,
  },
  {
    id: 'faq_2',
    question: 'What files do I receive for a logo and brand identity project?',
    answer:
      'You receive editable vector source files (AI, EPS, SVG), print-ready PDFs, transparent PNGs for web, and a clear guide covering colors and fonts.',
    order: 2,
  },
  {
    id: 'faq_3',
    question: 'Can you update an existing website instead of starting from scratch?',
    answer:
      'Yes. Share your current website link through the contact page and I will review what can be refreshed versus rebuilt.',
    order: 3,
  },
  {
    id: 'faq_4',
    question: 'Do prices include domain registration and hosting?',
    answer:
      'Domain registration and hosting belong directly to you so you always own your website. I help you set them up at no extra design fee.',
    order: 4,
  },
];

export interface ProcessStepItem {
  number: string;
  title: string;
  summary: string;
  detail: string;
}

export const PROCESS_STEPS: ProcessStepItem[] = [
  {
    number: '01',
    title: 'First conversation',
    summary: 'We talk through your business, customers, and what the project needs to achieve.',
    detail:
      'You tell me what you sell, who your buyers are, and share any examples you like. No long technical questionnaires.',
  },
  {
    number: '02',
    title: 'Clear scope and quote',
    summary: 'You receive a plain written breakdown of pages, deliverables, timeline, and fixed price.',
    detail:
      'Once we agree on the deliverables and deposit, your slot is booked on the studio calendar with firm milestone dates.',
  },
  {
    number: '03',
    title: 'Concepts and visual direction',
    summary: 'I share initial logo sketches or page wireframes early so you can steer the direction.',
    detail:
      'Reviewing layout and structure early prevents costly surprises later and keeps typography, spacing, and hierarchy clear.',
  },
  {
    number: '04',
    title: 'Design and build',
    summary: 'Your brand files or responsive website pages are crafted and tested on real devices.',
    detail:
      'Every website is checked across phone, tablet, and desktop widths, with fast image loading and accessible contrast.',
  },
  {
    number: '05',
    title: 'Review and refinements',
    summary: 'You walk through a private preview link and share feedback in plain notes.',
    detail:
      'We polish copy, spacing, and details across your included revision rounds until everything feels right.',
  },
  {
    number: '06',
    title: 'Launch and handover',
    summary: 'Files are delivered, your domain goes live, and you get post-launch support.',
    detail:
      'You keep full ownership of all source files, code, and accounts, backed by direct WhatsApp and email support.',
  },
];

export const STUDIO_TOOLS = [
  'Figma',
  'Adobe Illustrator',
  'React',
  'TypeScript',
  'Tailwind CSS',
  'WordPress',
  'Firebase',
  'Stripe',
  'GitHub',
  'Vercel',
];

export const DEFAULT_KNOWLEDGE_BASE: KnowledgeDoc[] = [
  {
    id: 'kb_studio',
    topic: 'Studio Overview & Location',
    content:
      'Awais Digital Studio is an independent logo, brand identity, and website design studio in Blue Area, Islamabad, Pakistan, serving small businesses worldwide. Direct contact is available via WhatsApp (+92 333 6343580) or email (danishdanishawais1@gmail.com).',
    order: 1,
  },
  {
    id: 'kb_payments',
    topic: 'Payment Terms & Methods',
    content:
      'Projects begin with a 50% deposit before work starts and 50% upon final approval before source files are sent or the website launches on your domain. Accepted payment methods are Wise, Payoneer, Stripe, and local Pakistani bank transfers.',
    order: 2,
  },
  {
    id: 'kb_ownership',
    topic: 'File Ownership & Hosting',
    content:
      'After final payment, clients keep 100% ownership of vector logo source files (AI, SVG, EPS, PDF, PNG) and custom website code. Domain registration and hosting accounts stay in the client name; setup assistance is included.',
    order: 3,
  },
  {
    id: 'kb_languages',
    topic: 'Supported Languages',
    content:
      'Awais communicates in English, Urdu, and Roman Urdu, and builds websites supporting English, Urdu, and Arabic including right-to-left layouts when included in scope.',
    order: 4,
  },
];
