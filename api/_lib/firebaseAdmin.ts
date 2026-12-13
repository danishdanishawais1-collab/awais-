import { getApps, initializeApp, cert, type App } from 'firebase-admin/app';
import { getAuth, type Auth } from 'firebase-admin/auth';
import { getFirestore, type Firestore } from 'firebase-admin/firestore';
import { getStorage, type Storage } from 'firebase-admin/storage';
import type { VercelRequest } from '@vercel/node';

export const ADMIN_EMAIL = 'danishdanishawais1@gmail.com';
const DEFAULT_DATABASE_ID = 'ai-studio-awaisdigitalstud-af229569-fdc3-4250-b714-91e51492e3c8';

let cachedApp: App | null = null;
let cachedDb: Firestore | null = null;
let cachedInitError: string | null = null;

function parseServiceAccount(): Record<string, any> | null {
  const b64 = process.env.FIREBASE_SERVICE_ACCOUNT_BASE64?.trim();
  const rawJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON?.trim();

  if (b64) {
    try {
      const decoded = Buffer.from(b64, 'base64').toString('utf8');
      const parsed = JSON.parse(decoded);
      if (parsed && typeof parsed === 'object' && parsed.project_id && parsed.private_key) {
        return parsed;
      }
      cachedInitError = 'FIREBASE_SERVICE_ACCOUNT_BASE64 is missing required service account fields.';
      return null;
    } catch (err) {
      cachedInitError = `Invalid FIREBASE_SERVICE_ACCOUNT_BASE64: ${
        err instanceof Error ? err.message : String(err)
      }`;
      return null;
    }
  }

  if (rawJson) {
    try {
      const parsed = JSON.parse(rawJson);
      if (parsed && typeof parsed === 'object' && parsed.project_id && parsed.private_key) {
        return parsed;
      }
      cachedInitError = 'FIREBASE_SERVICE_ACCOUNT_JSON is missing required service account fields.';
      return null;
    } catch (err) {
      cachedInitError = `Invalid FIREBASE_SERVICE_ACCOUNT_JSON: ${
        err instanceof Error ? err.message : String(err)
      }`;
      return null;
    }
  }

  cachedInitError = 'FIREBASE_SERVICE_ACCOUNT_BASE64 is not set.';
  return null;
}

export function getAdminApp(): App | null {
  if (cachedApp) return cachedApp;
  const existing = getApps();
  if (existing.length > 0) {
    cachedApp = existing[0];
    return cachedApp;
  }

  const sa = parseServiceAccount();
  if (!sa) return null;

  const storageBucket =
    process.env.FIREBASE_STORAGE_BUCKET ||
    process.env.VITE_FIREBASE_STORAGE_BUCKET ||
    `${sa.project_id}.firebasestorage.app`;

  cachedApp = initializeApp({
    credential: cert(sa as any),
    storageBucket,
  });
  cachedInitError = null;
  return cachedApp;
}

export function getAdminSdkStatus(): { configured: boolean; error: string | null } {
  const app = getAdminApp();
  return { configured: Boolean(app), error: cachedInitError };
}

export function getAdminDb(): Firestore | null {
  if (cachedDb) return cachedDb;
  const app = getAdminApp();
  if (!app) return null;

  const dbId =
    process.env.FIREBASE_DATABASE_ID?.trim() ||
    process.env.VITE_FIREBASE_DATABASE_ID?.trim() ||
    DEFAULT_DATABASE_ID;

  cachedDb = dbId && dbId !== '(default)' ? getFirestore(app, dbId) : getFirestore(app);
  return cachedDb;
}

export function getAdminAuth(): Auth | null {
  const app = getAdminApp();
  return app ? getAuth(app) : null;
}

export function getAdminStorage(): Storage | null {
  const app = getAdminApp();
  return app ? getStorage(app) : null;
}

export async function verifyAdminRequest(
  req: VercelRequest,
): Promise<{ uid: string; email: string } | null> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  if (!token) return null;

  const adminAuth = getAdminAuth();
  if (!adminAuth) return null;

  try {
    const decoded = await adminAuth.verifyIdToken(token);
    if (!decoded.email || decoded.email_verified !== true) return null;

    if (decoded.email.toLowerCase() === ADMIN_EMAIL) {
      return { uid: decoded.uid, email: decoded.email };
    }

    const db = getAdminDb();
    if (!db) return null;
    const adminDoc = await db.collection('admins').doc(decoded.uid).get();
    if (!adminDoc.exists) return null;
    return { uid: decoded.uid, email: decoded.email };
  } catch {
    return null;
  }
}

export function getClientIp(req: VercelRequest): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  if (Array.isArray(forwarded) && forwarded.length > 0) {
    return forwarded[0].trim();
  }
  const realIp = req.headers['x-real-ip'];
  if (typeof realIp === 'string' && realIp.length > 0) {
    return realIp.trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}
