import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import type { User as FirebaseUser } from 'firebase/auth';
import {
  DEFAULT_FAQS,
  DEFAULT_KNOWLEDGE_BASE,
  DEFAULT_PACKAGES,
  DEFAULT_PORTFOLIO,
  DEFAULT_SERVICES,
  DEFAULT_SETTINGS,
  DEFAULT_TESTIMONIALS,
} from '../data/defaultContent';
import {
  FaqItem,
  KnowledgeDoc,
  PortfolioItem,
  ServiceItem,
  ServicePackage,
  StudioSettings,
  Testimonial,
} from '../types';

interface StudioDataContextValue {
  services: ServiceItem[];
  packages: ServicePackage[];
  portfolio: PortfolioItem[];
  testimonials: Testimonial[];
  faqs: FaqItem[];
  knowledgeBase: KnowledgeDoc[];
  settings: StudioSettings;
  loading: boolean;
  user: FirebaseUser | null;
  authReady: boolean;
  isAdminUser: boolean;
  refreshPublicData: () => Promise<void>;
  initAdminSession: () => Promise<void>;
  logoutAdmin: () => Promise<void>;
}

const StudioDataContext = createContext<StudioDataContextValue | null>(null);

const ADMIN_EMAIL = 'danishdanishawais1@gmail.com';
const SESSION_TIMEOUT_MS = 30 * 60 * 1000;

export const StudioDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [services, setServices] = useState<ServiceItem[]>(DEFAULT_SERVICES);
  const [packages, setPackages] = useState<ServicePackage[]>(DEFAULT_PACKAGES);
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>(DEFAULT_PORTFOLIO);
  const [testimonials, setTestimonials] = useState<Testimonial[]>(DEFAULT_TESTIMONIALS);
  const [faqs, setFaqs] = useState<FaqItem[]>(DEFAULT_FAQS);
  const [knowledgeBase, setKnowledgeBase] = useState<KnowledgeDoc[]>(DEFAULT_KNOWLEDGE_BASE);
  const [settings, setSettings] = useState<StudioSettings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(false);

  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdminUser, setIsAdminUser] = useState(false);
  const authUnsubRef = useRef<(() => void) | null>(null);
  const authInitStartedRef = useRef(false);

  // Public visitors load dynamic CMS overrides through /api/public-data (never directly from Firestore)
  const refreshPublicData = useCallback(async () => {
    if (typeof window === 'undefined') return;
    try {
      const resp = await fetch('/api/public-data', { cache: 'default' });
      if (!resp.ok) return;
      const data = (await resp.json()) as {
        services?: ServiceItem[];
        packages?: ServicePackage[];
        portfolio?: PortfolioItem[];
        testimonials?: Testimonial[];
        faqs?: FaqItem[];
        knowledgeBase?: KnowledgeDoc[];
        settings?: StudioSettings;
      };

      if (Array.isArray(data.services) && data.services.length > 0) {
        setServices([...data.services].sort((a, b) => (a.order ?? 0) - (b.order ?? 0)));
      }
      if (Array.isArray(data.packages) && data.packages.length > 0) {
        setPackages([...data.packages].sort((a, b) => (a.order ?? 0) - (b.order ?? 0)));
      }
      if (Array.isArray(data.portfolio) && data.portfolio.length > 0) {
        setPortfolio([...data.portfolio].sort((a, b) => (a.order ?? 0) - (b.order ?? 0)));
      }
      if (Array.isArray(data.testimonials) && data.testimonials.length > 0) {
        const approved = data.testimonials
          .filter((t) => t.approved !== false)
          .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
        if (approved.length > 0) setTestimonials(approved);
      }
      if (Array.isArray(data.faqs) && data.faqs.length > 0) {
        setFaqs([...data.faqs].sort((a, b) => (a.order ?? 0) - (b.order ?? 0)));
      }
      if (Array.isArray(data.knowledgeBase) && data.knowledgeBase.length > 0) {
        setKnowledgeBase([...data.knowledgeBase].sort((a, b) => (a.order ?? 0) - (b.order ?? 0)));
      }
      if (data.settings) {
        setSettings((prev) => ({ ...prev, ...data.settings }));
      }
    } catch {
      // Keep bundled defaults seamlessly
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.location.pathname.startsWith('/admin')) {
      void refreshPublicData();
      return;
    }
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    let handle = 0;
    if (w.requestIdleCallback) {
      handle = w.requestIdleCallback(() => void refreshPublicData(), { timeout: 1200 });
      return () => w.cancelIdleCallback?.(handle);
    }
    handle = window.setTimeout(() => void refreshPublicData(), 250);
    return () => window.clearTimeout(handle);
  }, [refreshPublicData]);

  // Dynamically load Firebase Auth + Firestore SDK ONLY when /admin or /admin/health requests it
  const initAdminSession = useCallback(async () => {
    if (authInitStartedRef.current) return;
    authInitStartedRef.current = true;
    try {
      const [{ auth, db, isFirebaseConfigured }, { getRedirectResult, onAuthStateChanged }, { doc, getDoc }] =
        await Promise.all([
          import('../lib/firebase'),
          import('firebase/auth'),
          import('firebase/firestore'),
        ]);

      if (!isFirebaseConfigured || !auth || !db) {
        setAuthReady(true);
        setIsAdminUser(false);
        return;
      }

      // Resolve any pending Google redirect login seamlessly
      try {
        await getRedirectResult(auth);
      } catch {
        // Redirect errors are surfaced via admin login state if needed
      }

      const unsub = onAuthStateChanged(auth, async (fbUser) => {
        setUser(fbUser);
        if (fbUser && fbUser.emailVerified) {
          if (fbUser.email?.toLowerCase() === ADMIN_EMAIL) {
            setIsAdminUser(true);
          } else {
            try {
              const adminDoc = await getDoc(doc(db, 'admins', fbUser.uid));
              setIsAdminUser(adminDoc.exists());
            } catch {
              setIsAdminUser(false);
            }
          }
        } else {
          setIsAdminUser(false);
        }
        setAuthReady(true);
      });
      authUnsubRef.current = unsub;
    } catch {
      setAuthReady(true);
    }
  }, []);

  useEffect(() => {
    return () => {
      authUnsubRef.current?.();
      authUnsubRef.current = null;
    };
  }, []);

  const logoutAdmin = useCallback(async () => {
    const [{ auth, isFirebaseConfigured }, { signOut }] = await Promise.all([
      import('../lib/firebase'),
      import('firebase/auth'),
    ]);
    if (isFirebaseConfigured && auth) {
      await signOut(auth);
    }
    setIsAdminUser(false);
  }, []);

  useEffect(() => {
    if (!user || !isAdminUser) return;
    let timer: number;
    const resetTimer = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        void logoutAdmin();
      }, SESSION_TIMEOUT_MS);
    };
    const events = ['mousedown', 'keydown', 'touchstart', 'scroll'];
    events.forEach((ev) => window.addEventListener(ev, resetTimer, { passive: true }));
    resetTimer();
    return () => {
      window.clearTimeout(timer);
      events.forEach((ev) => window.removeEventListener(ev, resetTimer));
    };
  }, [user, isAdminUser, logoutAdmin]);

  return (
    <StudioDataContext.Provider
      value={{
        services,
        packages,
        portfolio,
        testimonials,
        faqs,
        knowledgeBase,
        settings,
        loading,
        user,
        authReady,
        isAdminUser,
        refreshPublicData,
        initAdminSession,
        logoutAdmin,
      }}
    >
      {children}
    </StudioDataContext.Provider>
  );
};

export function useStudioData() {
  const ctx = useContext(StudioDataContext);
  if (!ctx) throw new Error('useStudioData must be used inside StudioDataProvider');
  return ctx;
}
