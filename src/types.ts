export type ProjectCategory = 'Logo & Brand' | 'Websites' | 'E-commerce';

export type MockupType = 'business-card' | 'signage' | 'packaging' | 'browser';

export interface ServiceItem {
  id: string;
  slug: string;
  title: string;
  category: string;
  shortDesc: string;
  fullDesc: string;
  features: string[];
  timeline: string;
  startingPriceUSD: number;
  featured: boolean;
  order: number;
  active: boolean;
}

export interface ServicePackage {
  id: string;
  name: string;
  summary: string;
  priceUSD: number;
  pricePKR: number;
  timeline: string;
  revisions: string;
  popular?: boolean;
  order: number;
  deliverables: string[];
}

export interface PortfolioItem {
  id: string;
  slug: string;
  title: string;
  category: ProjectCategory;
  client: string;
  year: string;
  mockupType: MockupType;
  deliverables: string[];
  problem: string;
  whatIDid: string;
  result: string;
  image: string;
  gallery?: string[];
  isPlaceholder: boolean;
  featured: boolean;
  order: number;
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  company: string;
  quote: string;
  serviceUsed: string;
  isPlaceholder: boolean;
  approved: boolean;
  order: number;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  order: number;
}

export interface KnowledgeDoc {
  id: string;
  topic: string;
  content: string;
  order: number;
}

export interface ChatConversation {
  id: string;
  sessionToken: string;
  dateKey: string;
  firstMessage: string;
  transcript: string;
  messageCount: number;
  turnstileVerified?: boolean;
  linkedInquiryId?: string;
  createdAt: any;
  updatedAt?: any;
}

export type InquiryStatus = 'New' | 'Contacted' | 'Quote Sent' | 'Won' | 'Lost';
export type InquiryEmailStatus = 'sent' | 'failed' | 'pending';

export interface Inquiry {
  id: string;
  name: string;
  email: string;
  phone?: string;
  service: string;
  budget: string;
  message: string;
  status: InquiryStatus;
  notes?: string;
  tags?: string[];
  sourcePage?: string;
  source?: 'Contact form' | 'AI chat';
  transcript?: string;
  emailStatus?: InquiryEmailStatus;
  emailError?: string;
  emailAttempts?: number;
  emailLastAttemptAt?: string;
  createdAt: any;
  updatedAt?: any;
}

export type ClientProjectStatus =
  | 'Discovery'
  | 'Design'
  | 'Development'
  | 'Review'
  | 'Completed'
  | 'On Hold';

export interface ClientProject {
  id: string;
  clientName: string;
  clientEmail?: string;
  title: string;
  service: string;
  status: ClientProjectStatus;
  progress: number;
  budget?: string;
  targetDate?: string;
  notes?: string;
  createdAt: string;
}

export interface MediaItem {
  id: string;
  name: string;
  url: string;
  storagePath?: string;
  mimeType?: string;
  sizeBytes?: number;
  createdAt: string;
}

export interface ActivityLog {
  id: string;
  action: string;
  target: string;
  actorEmail: string;
  createdAt: string;
}

export interface TrashItem {
  id: string;
  collectionName: string;
  originalId: string;
  label: string;
  payload: Record<string, any>;
  deletedAt: string;
}

export interface PageSeoConfig {
  title: string;
  description: string;
}

export interface StudioSettings {
  studioName: string;
  tagline: string;
  siteUrl?: string;
  email: string;
  notifyEmails?: string;
  visitorConfirmationEnabled?: boolean;
  phone: string;
  whatsapp: string;
  address: string;
  fiverrUrl: string;
  linkedinUrl?: string;
  githubUrl?: string;
  instagramUrl?: string;
  behanceUrl?: string;
  pinterestUrl?: string;
  logoUrl?: string;
  founderPhotoUrl?: string;
  analyticsEnabled?: boolean;
  analyticsId?: string;
  exchangeRatePKR: number;
  seoPages?: Record<string, PageSeoConfig>;
  googleSiteVerification?: string;
  bingVerification?: string;
  chatEnabled?: boolean;
  chatModel?: string;
  chatGreeting?: string;
  chatQuickReplies?: string[];
  chatDailyCap?: number;
  chatHourlyLimit?: number;
  turnstileSiteKey?: string;
}
