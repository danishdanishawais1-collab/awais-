import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import type { User as FirebaseUser } from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';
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

function decodeFirestoreValue(val: any): any {
  if (!val || typeof val !== 'object') return null;
  if ('stringValue' in val) return val.stringValue;
  if ('booleanValue' in val) return Boolean(val.booleanValue);
  if ('integerValue' in val) return Number(val.integerValue);
  if ('doubleValue' in val) return Number(val.doubleValue);
  if ('nullValue' in val) return null;
  if ('timestampValue' in val) return val.timestampValue;
  if ('arrayValue' in val) {
    return Array.isArray(val.arrayValue?.values)
      ? val.arrayValue.values.map(decodeFirestoreValue)
      : [];
  }
  if ('mapValue' in val) {
    const out: Record<string, any> = {};
    const fields = val.mapValue?.fields || {};
    for (const [k, v] of Object.entries(fields)) {
      out[k] = decodeFirestoreValue(v);
    }
    return out;
  }
  return null;
}

async function fetchPublicCollectionRest<T>(collectionName: string, pageSize = 50): Promise<T[]> {
  if (!firebaseConfig.projectId || !firebaseConfig.apiKey) return [];
  const dbId = firebaseConfig.firestoreDatabaseId || '(default)';
  const url = `https://firestore.googleapis.com/v1/projects/${firebaseConfig.projectId}/databases/${dbId}/documents/${collectionName}?pageSize=${pageSize}&key=${encodeURIComponent(firebaseConfig.apiKey)}`;
  const resp = await fetch(url);
  if (!resp.ok) return [];
  const json = (await resp.json()) as { documents?: Array<{ fields?: Record<string, any> }> };
  if (!Array.isArray(json.documents)) return [];
  return json.documents.map((d) => decodeFirestoreValue({ mapValue: { fields: d.fields || {} } }) as T);
}

async function fetchPublicDocRest<T>(collectionName: string, docId: string): Promise<T | null> {
  if (!firebaseConfig.projectId || !firebaseConfig.apiKey) return null;
  const dbId = firebaseConfig.firestoreDatabaseId || '(default)';
  const url = `https://firestore.googleapis.com/v1/projects/${firebaseConfig.projectId}/databases/${dbId}/documents/${collectionName}/${docId}?key=${encodeURIComponent(firebaseConfig.apiKey)}`;
  const resp = await fetch(url);
  if (!resp.ok) return null;
  const json = (await resp.json()) as { fields?: Record<string, any> };
  return decodeFirestoreValue({ mapValue: { fields: json.fields || {} } }) as T;
}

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

  const refreshPublicData = useCallback(async () => {
    if (typeof window === 'undefined') return;
    try {
      const [srvList, pkgList, portList, testList, faqList, kbList, pubSettings] =
        await Promise.allSettled([
          fetchPublicCollectionRest<ServiceItem>('services', 30),
          fetchPublicCollectionRest<ServicePackage>('packages', 10),
          fetchPublicCollectionRest<PortfolioItem>('projects_showcase', 50),
          fetchPublicCollectionRest<Testimonial>('testimonials', 25),
          fetchPublicCollectionRest<FaqItem>('faqs', 25),
          fetchPublicCollectionRest<KnowledgeDoc>('knowledge_base', 35),
          fetchPublicDocRest<StudioSettings>('settings', 'public'),
        ]);

      if (srvList.status === 'fulfilled' && srvList.value.length > 0) {
        setServices([...srvList.value].sort((a, b) => (a.order ?? 0) - (b.order ?? 0)));
      }
      if (pkgList.status === 'fulfilled' && pkgList.value.length > 0) {
        setPackages([...pkgList.value].sort((a, b) => (a.order ?? 0) - (b.order ?? 0)));
      }
      if (portList.status === 'fulfilled' && portList.value.length > 0) {
        setPortfolio([...portList.value].sort((a, b) => (a.order ?? 0) - (b.order ?? 0)));
      }
      if (testList.status === 'fulfilled' && testList.value.length > 0) {
        const approved = testList.value
          .filter((t) => t.approved !== false)
          .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
        if (approved.length > 0) setTestimonials(approved);
      }
      if (faqList.status === 'fulfilled' && faqList.value.length > 0) {
        setFaqs([...faqList.value].sort((a, b) => (a.order ?? 0) - (b.order ?? 0)));
      }
      if (kbList.status === 'fulfilled' && kbList.value.length > 0) {
        setKnowledgeBase([...kbList.value].sort((a, b) => (a.order ?? 0) - (b.order ?? 0)));
      }
      if (pubSettings.status === 'fulfilled' && pubSettings.value) {
        setSettings((prev) => ({ ...prev, ...pubSettings.value }));
      }
    } catch {
      // Keep bundled defaults seamlessly
    } finally {
      setLoading(false);
    }
  }, []);

  // Refresh public CMS content smoothly after paint / idle without blocking First Paint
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

  // Dynamically load Firebase Auth + Firestore SDK ONLY when /admin requests it
  const initAdminSession = useCallback(async () => {
    if (authInitStartedRef.current) return;
    authInitStartedRef.current = true;
    try {
      const [{ auth, db }, { onAuthStateChanged }, { doc, getDoc }] = await Promise.all([
        import('../lib/firebase'),
        import('firebase/auth'),
        import('firebase/firestore'),
      ]);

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
    const [{ auth }, { signOut }] = await Promise.all([
      import('../lib/firebase'),
      import('firebase/auth'),
    ]);
    await signOut(auth);
    setIsAdminUser(false);
  }, []);

  // Admin session inactivity timeout (30 mins)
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
