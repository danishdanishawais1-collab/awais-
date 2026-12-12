import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getAdminDb, verifyAdminRequest } from './_lib/firebaseAdmin';
import { dispatchInquiryNotifications, saveAndNotifyInquiry } from './_lib/inquiryService';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  const admin = await verifyAdminRequest(req);
  if (!admin) {
    return res.status(401).json({ error: 'Administrator sign-in is required.' });
  }

  const db = getAdminDb();
  if (!db) {
    return res.status(500).json({ error: 'Firebase Admin service account is not configured.' });
  }

  const { action, inquiryId } = (req.body || {}) as { action?: string; inquiryId?: string };

  if (action === 'test') {
    try {
      const result = await saveAndNotifyInquiry({
        name: 'Test Inquiry Check',
        email: admin.email,
        phone: '+92 333 6343580',
        service: 'Custom Website Design & Development',
        budget: '$450 - $950 (Essential Launch)',
        message:
          'Automated test inquiry sent from the Awais Digital Studio admin panel to verify Firestore saving and Resend email delivery.',
        source: 'Contact form',
        sourcePage: '/admin',
      });
      return res.status(200).json({
        success: true,
        inquiryId: result.inquiryId,
        emailStatus: result.emailStatus,
        emailError: result.emailError || '',
        visitorConfirmed: result.visitorConfirmed,
      });
    } catch (err: any) {
      console.error('[ADMIN TEST INQUIRY ERROR]:', err);
      return res.status(500).json({ error: err?.message || 'Test inquiry failed.' });
    }
  }

  if (action === 'resend') {
    if (!inquiryId || typeof inquiryId !== 'string') {
      return res.status(400).json({ error: 'inquiryId is required.' });
    }

    try {
      const ref = db.collection('inquiries').doc(inquiryId);
      const snap = await ref.get();
      if (!snap.exists) {
        return res.status(404).json({ error: 'Inquiry not found.' });
      }
      const data = snap.data()!;
      const createdAtDate =
        typeof data.createdAt?.toDate === 'function' ? data.createdAt.toDate() : new Date();

      const notifyResult = await dispatchInquiryNotifications({
        inquiryId,
        name: String(data.name || ''),
        email: String(data.email || ''),
        phone: typeof data.phone === 'string' ? data.phone : undefined,
        service: String(data.service || ''),
        budget: String(data.budget || 'Custom'),
        message: String(data.message || ''),
        source: data.source === 'AI chat' ? 'AI chat' : 'Contact form',
        transcript: typeof data.transcript === 'string' ? data.transcript : undefined,
        createdAtDate,
      });

      const previousAttempts = Number(data.emailAttempts || 0);
      await ref.update({
        emailStatus: notifyResult.emailStatus,
        emailAttempts: previousAttempts + notifyResult.emailAttempts,
        emailError: notifyResult.emailError ? notifyResult.emailError.slice(0, 400) : '',
        emailLastAttemptAt: new Date().toISOString(),
      });

      return res.status(200).json({
        success: notifyResult.emailStatus === 'sent',
        emailStatus: notifyResult.emailStatus,
        emailError: notifyResult.emailError || '',
      });
    } catch (err: any) {
      console.error('[ADMIN RESEND ERROR]:', err);
      return res.status(500).json({ error: err?.message || 'Could not resend notification.' });
    }
  }

  return res.status(400).json({ error: 'Unsupported action.' });
}
