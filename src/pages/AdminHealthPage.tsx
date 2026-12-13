import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Loader2, RefreshCw, XCircle } from 'lucide-react';
import { PageHead } from '../components/PageHead';
import { useStudioData } from '../context/StudioDataContext';
import {
  auth,
  firebaseClientConfig,
  isFirebaseConfigured,
  testAdminFirestoreConnection,
} from '../lib/firebase';

interface CheckResult {
  id: string;
  label: string;
  passed: boolean | null;
  detail: string;
}

export const AdminHealthPage: React.FC = () => {
  const { user, authReady, isAdminUser, initAdminSession, settings } = useStudioData();
  const [running, setRunning] = useState(false);
  const [checks, setChecks] = useState<CheckResult[]>([]);

  useEffect(() => {
    void initAdminSession();
  }, [initAdminSession]);

  const runHealthChecks = useCallback(async () => {
    if (!isAdminUser || !user) return;
    setRunning(true);

    const results: CheckResult[] = [];

    // 1. Firebase config loaded
    results.push({
      id: 'firebase-config',
      label: 'Firebase config loaded (VITE_FIREBASE_*)',
      passed: isFirebaseConfigured,
      detail: isFirebaseConfigured
        ? `Project: ${firebaseClientConfig.projectId} · Auth domain: ${firebaseClientConfig.authDomain}`
        : 'Missing one or more VITE_FIREBASE_* environment variables.',
    });

    // 2. Firebase Auth reachable
    let idToken = '';
    try {
      if (!auth?.currentUser) throw new Error('No active authenticated user');
      idToken = await auth.currentUser.getIdToken(true);
      results.push({
        id: 'firebase-auth',
        label: 'Firebase Auth reachable',
        passed: Boolean(idToken),
        detail: `Verified admin session: ${auth.currentUser.email}`,
      });
    } catch (err: any) {
      results.push({
        id: 'firebase-auth',
        label: 'Firebase Auth reachable',
        passed: false,
        detail: err?.message || 'Could not reach Firebase Auth.',
      });
    }

    // 3. Firestore reachable (client SDK)
    const fsRes = await testAdminFirestoreConnection();
    results.push({
      id: 'firestore-client',
      label: 'Firestore reachable (Admin client SDK)',
      passed: fsRes.ok,
      detail: fsRes.ok
        ? `Connected to database "${firebaseClientConfig.firestoreDatabaseId}".`
        : fsRes.error || 'Could not read Firestore settings document.',
    });

    // 4. /api/inquiry reachable
    let inquiryReachable = false;
    let inquiryPing: Record<string, any> | null = null;
    try {
      const resp = await fetch('/api/inquiry');
      if (resp.ok) {
        inquiryPing = await resp.json();
        inquiryReachable = Boolean(inquiryPing?.ok);
      }
      results.push({
        id: 'api-inquiry',
        label: '/api/inquiry reachable',
        passed: inquiryReachable,
        detail: inquiryReachable
          ? 'GET /api/inquiry responded with HTTP 200.'
          : `Unexpected HTTP ${resp.status} from /api/inquiry.`,
      });
    } catch (err: any) {
      results.push({
        id: 'api-inquiry',
        label: '/api/inquiry reachable',
        passed: false,
        detail: err?.message || 'Network error reaching /api/inquiry.',
      });
    }

    // 5. Server diagnostics via /api/admin-health (Turnstile + Resend + Admin SDK)
    let adminHealth: Record<string, any> | null = null;
    if (idToken) {
      try {
        const resp = await fetch('/api/admin-health', {
          headers: { Authorization: `Bearer ${idToken}` },
        });
        if (resp.ok) {
          adminHealth = await resp.json();
        }
      } catch {}
    }

    const clientTurnstileKey = Boolean(
      (import.meta.env.VITE_TURNSTILE_SITE_KEY || settings.turnstileSiteKey || '').trim(),
    );
    const serverTurnstileKey = Boolean(
      adminHealth ? adminHealth.turnstileSecretSet : inquiryPing?.turnstileConfigured,
    );
    const turnstilePassed = clientTurnstileKey && serverTurnstileKey;

    results.push({
      id: 'turnstile-keys',
      label: 'Turnstile keys set (client + server)',
      passed: turnstilePassed,
      detail: `Client site key: ${clientTurnstileKey ? 'Set' : 'Missing'} · Server TURNSTILE_SECRET_KEY: ${
        serverTurnstileKey ? 'Set' : 'Missing'
      }`,
    });

    if (adminHealth) {
      results.push({
        id: 'admin-sdk',
        label: 'Server Firebase Admin SDK & Firestore',
        passed: Boolean(adminHealth.firebaseAdminConfigured && adminHealth.firestoreAdminReachable),
        detail: adminHealth.firebaseAdminConfigured
          ? adminHealth.firestoreAdminReachable
            ? 'FIREBASE_SERVICE_ACCOUNT_BASE64 loaded and Firestore Admin reachable.'
            : 'Service account loaded, but Firestore Admin check failed.'
          : adminHealth.firebaseAdminError || 'FIREBASE_SERVICE_ACCOUNT_BASE64 not set.',
      });

      results.push({
        id: 'resend-email',
        label: 'Resend email delivery keys',
        passed: Boolean(adminHealth.resendKeySet),
        detail: `RESEND_API_KEY: ${adminHealth.resendKeySet ? 'Set' : 'Missing'} · FROM_EMAIL: ${
          adminHealth.fromEmailSet ? 'Set' : 'Default onboarding@resend.dev'
        } · NOTIFY_EMAIL: ${adminHealth.notifyEmailSet ? 'Set' : 'Fallback to admin/settings'}`,
      });
    }

    setChecks(results);
    setRunning(false);
  }, [isAdminUser, user, settings.turnstileSiteKey]);

  useEffect(() => {
    if (isAdminUser && user) {
      void runHealthChecks();
    }
  }, [isAdminUser, user, runHealthChecks]);

  if (!authReady) {
    return (
      <>
        <PageHead title="System Health | Awais Digital Studio" description="Private diagnostics" noindex />
        <div className="min-h-screen bg-[#F6F8FB] flex items-center justify-center px-6">
          <div className="flex items-center gap-3 text-sm text-[#5B6B82]">
            <Loader2 className="w-4 h-4 animate-spin text-[#0B1F3A]" />
            <span>Checking admin session...</span>
          </div>
        </div>
      </>
    );
  }

  if (!user || !isAdminUser) {
    return (
      <>
        <PageHead title="System Health | Awais Digital Studio" description="Private diagnostics" noindex />
        <div className="min-h-screen bg-[#F6F8FB] flex items-center justify-center px-5">
          <div className="w-full max-w-md bg-white border border-[#E3E9F2] rounded-[12px] p-8 space-y-4 text-center">
            <h1 className="font-display text-2xl text-[#0B1F3A]">Administrator sign-in required</h1>
            <p className="text-sm text-[#5B6B82]">
              Diagnostics are available only to signed-in studio administrators.
            </p>
            <Link
              to="/admin"
              className="inline-flex items-center justify-center min-h-[44px] px-5 rounded-[8px] bg-[#0B1F3A] text-white text-sm font-semibold"
            >
              Go to Admin sign in
            </Link>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <PageHead title="System Health | Awais Digital Studio" description="Private diagnostics" noindex />
      <div className="min-h-screen bg-[#F6F8FB] text-[#0B1F3A]">
        <header className="bg-[#0B1F3A] text-white border-b border-white/10">
          <div className="max-w-[960px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
            <Link
              to="/admin"
              className="inline-flex items-center gap-2 text-sm text-[#9CC3E8] hover:text-white"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Admin</span>
            </Link>
            <button
              type="button"
              disabled={running}
              onClick={() => void runHealthChecks()}
              className="min-h-[38px] px-3.5 rounded-[8px] border border-white/20 text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-white/10 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${running ? 'animate-spin' : ''}`} />
              <span>Run checks</span>
            </button>
          </div>
        </header>

        <main className="max-w-[960px] mx-auto px-5 sm:px-8 py-10 space-y-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#5B6B82]">
              Deployment Diagnostics
            </p>
            <h1 className="font-display text-3xl text-[#0B1F3A] mt-1">Studio health checks</h1>
          </div>

          <div className="bg-white border border-[#E3E9F2] rounded-[12px] divide-y divide-[#E3E9F2]">
            {checks.map((item) => (
              <div key={item.id} className="p-5 flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-[#0B1F3A]">{item.label}</p>
                  <p className="text-xs text-[#5B6B82]">{item.detail}</p>
                </div>
                <div className="shrink-0 flex items-center gap-1.5 text-xs font-semibold">
                  {item.passed ? (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[6px] bg-[#9CC3E8]/25 text-[#0B1F3A]">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Pass</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[6px] bg-[#F6F8FB] border border-[#0B1F3A]/30 text-[#0B1F3A]">
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Fail</span>
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </main>
      </div>
    </>
  );
};
