import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getAdminDb, getAdminSdkStatus, verifyAdminRequest } from './_lib/firebaseAdmin';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  const admin = await verifyAdminRequest(req);
  if (!admin) {
    return res.status(401).json({ error: 'Administrator sign-in is required.' });
  }

  const sdk = getAdminSdkStatus();
  const db = getAdminDb();
  let firestoreAdminReachable = false;

  if (db) {
    try {
      await db.collection('settings').doc('public').get();
      firestoreAdminReachable = true;
    } catch (err) {
      console.error('[ADMIN HEALTH FIRESTORE CHECK]:', err);
    }
  }

  res.setHeader('Cache-Control', 'no-store');
  return res.status(200).json({
    ok: true,
    firebaseAdminConfigured: sdk.configured,
    firebaseAdminError: sdk.error || '',
    firestoreAdminReachable,
    turnstileSecretSet: Boolean(process.env.TURNSTILE_SECRET_KEY?.trim()),
    turnstileSiteKeyEnvSet: Boolean(process.env.VITE_TURNSTILE_SITE_KEY?.trim()),
    resendKeySet: Boolean(process.env.RESEND_API_KEY?.trim()),
    fromEmailSet: Boolean(process.env.FROM_EMAIL?.trim()),
    notifyEmailSet: Boolean(process.env.NOTIFY_EMAIL?.trim()),
    anthropicKeySet: Boolean(process.env.ANTHROPIC_API_KEY?.trim()),
    checkedAt: new Date().toISOString(),
  });
}
