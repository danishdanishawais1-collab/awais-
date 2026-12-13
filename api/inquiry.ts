import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getAdminDb, getAdminSdkStatus, getClientIp } from './_lib/firebaseAdmin';
import {
  checkIpRateLimit,
  isValidEmail,
  saveAndNotifyInquiry,
  verifyTurnstileToken,
} from './_lib/inquiryService';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method === 'GET') {
    const adminSdk = getAdminSdkStatus();
    const turnstileConfigured = Boolean(process.env.TURNSTILE_SECRET_KEY?.trim());
    const emailConfigured = Boolean(process.env.RESEND_API_KEY?.trim());
    return res.status(200).json({
      ok: true,
      reachable: true,
      adminSdkConfigured: adminSdk.configured,
      turnstileConfigured,
      emailConfigured,
      timestamp: new Date().toISOString(),
    });
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  const body = (req.body || {}) as Record<string, unknown>;
  const {
    name,
    email,
    phone,
    service,
    budget,
    message,
    website,
    turnstileToken,
    sourcePage,
  } = body;

  // Honeypot field check: pretend success without saving or emailing
  if (typeof website === 'string' && website.trim() !== '') {
    return res.status(200).json({ success: true });
  }

  const cleanName = typeof name === 'string' ? name.trim() : '';
  const cleanEmail = typeof email === 'string' ? email.trim() : '';
  const cleanPhone = typeof phone === 'string' ? phone.trim().slice(0, 40) : '';
  const cleanService = typeof service === 'string' ? service.trim() : '';
  const cleanBudget =
    typeof budget === 'string' && budget.trim() ? budget.trim().slice(0, 80) : 'Custom';
  const cleanMessage = typeof message === 'string' ? message.trim() : '';
  const cleanSourcePage =
    typeof sourcePage === 'string' && sourcePage.startsWith('/')
      ? sourcePage.slice(0, 120)
      : '/contact';

  if (cleanName.length < 2 || cleanName.length > 120) {
    return res.status(400).json({ error: 'Please enter your name.' });
  }
  if (!isValidEmail(cleanEmail)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }
  if (cleanService.length < 2 || cleanService.length > 120) {
    return res.status(400).json({ error: 'Please choose a service.' });
  }
  if (cleanMessage.length < 10 || cleanMessage.length > 3000) {
    return res
      .status(400)
      .json({ error: 'Please write a short project message (10 to 3000 characters).' });
  }

  const clientIp = getClientIp(req);

  // Verify Cloudflare Turnstile server-side before rate limit / database write
  const turnstileCheck = await verifyTurnstileToken(
    typeof turnstileToken === 'string' ? turnstileToken : undefined,
    clientIp,
  );
  if (!turnstileCheck.ok) {
    return res.status(403).json({
      code: 'turnstile_failed',
      error: 'Please complete the human check',
    });
  }

  // IP Rate limit: max 5 submissions per hour
  const limited = await checkIpRateLimit({
    namespace: 'inquiry',
    key: clientIp,
    maxRequests: 5,
    windowMs: 60 * 60 * 1000,
  });
  if (limited) {
    return res.status(429).json({
      code: 'rate_limited',
      error: 'Too many attempts, try later',
    });
  }

  if (!getAdminDb()) {
    console.error('[INQUIRY API ERROR]: Firebase Admin SDK is not initialized.', getAdminSdkStatus().error);
    return res.status(500).json({
      code: 'server_error',
      error: 'Something went wrong, please message me on WhatsApp',
    });
  }

  try {
    const result = await saveAndNotifyInquiry({
      name: cleanName,
      email: cleanEmail,
      phone: cleanPhone || undefined,
      service: cleanService,
      budget: cleanBudget,
      message: cleanMessage,
      source: 'Contact form',
      sourcePage: cleanSourcePage,
    });

    return res.status(201).json({
      success: true,
      inquiryId: result.inquiryId,
      emailStatus: result.emailStatus,
      visitorConfirmed: result.visitorConfirmed,
    });
  } catch (err) {
    console.error('[INQUIRY SAVE ERROR]:', err);
    return res.status(500).json({
      code: 'server_error',
      error: 'Something went wrong, please message me on WhatsApp',
    });
  }
}
