import crypto from 'crypto';
import { FieldValue } from 'firebase-admin/firestore';
import { ADMIN_EMAIL, getAdminDb } from './firebaseAdmin';
import { getStudioContext } from './studioContext';

const memoryRateMap = new Map<string, number[]>();

export function isValidEmail(val: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val) && val.length <= 160;
}

export function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

export async function verifyTurnstileToken(
  token: string | undefined,
  remoteIp: string,
): Promise<{ ok: boolean; skipped?: boolean; reason?: string }> {
  const secret = process.env.TURNSTILE_SECRET_KEY?.trim();
  if (!secret) {
    return { ok: true, skipped: true };
  }
  if (!token || typeof token !== 'string' || token.trim().length < 5) {
    return { ok: false, reason: 'missing_token' };
  }

  try {
    const form = new URLSearchParams();
    form.set('secret', secret);
    form.set('response', token.trim());
    if (remoteIp && remoteIp !== 'unknown') {
      form.set('remoteip', remoteIp);
    }

    const resp = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: form.toString(),
    });
    if (!resp.ok) {
      console.error('[TURNSTILE HTTP ERROR]:', resp.status);
      return { ok: false, reason: 'siteverify_http_error' };
    }
    const data = (await resp.json()) as { success?: boolean; 'error-codes'?: string[] };
    if (!data.success) {
      console.warn('[TURNSTILE REJECTED]:', data['error-codes']);
      return { ok: false, reason: 'verification_failed' };
    }
    return { ok: true };
  } catch (err) {
    console.error('[TURNSTILE EXCEPTION]:', err);
    return { ok: false, reason: 'network_error' };
  }
}

export async function checkIpRateLimit(params: {
  namespace: 'inquiry' | 'chat_ip' | 'chat_session';
  key: string;
  maxRequests: number;
  windowMs: number;
}): Promise<boolean> {
  const now = Date.now();
  const hash = crypto
    .createHash('sha256')
    .update(`${params.namespace}:${params.key}`)
    .digest('hex')
    .slice(0, 32);

  const db = getAdminDb();
  if (db) {
    try {
      const ref = db.collection('rate_limits').doc(`${params.namespace}_${hash}`);
      const limited = await db.runTransaction(async (tx) => {
        const snap = await tx.get(ref);
        const existingTs: number[] = Array.isArray(snap.data()?.timestamps)
          ? snap.data()!.timestamps.filter((t: unknown) => typeof t === 'number' && now - t < params.windowMs)
          : [];

        if (existingTs.length >= params.maxRequests) {
          tx.set(ref, { timestamps: existingTs, updatedAt: now }, { merge: true });
          return true;
        }
        existingTs.push(now);
        tx.set(ref, { timestamps: existingTs, updatedAt: now }, { merge: true });
        return false;
      });
      return limited;
    } catch (err) {
      console.warn('[RATE LIMIT FIRESTORE FALLBACK]:', err);
    }
  }

  // Fallback to per-instance memory rate limiter
  const memKey = `${params.namespace}_${hash}`;
  const current = (memoryRateMap.get(memKey) || []).filter((t) => now - t < params.windowMs);
  if (current.length >= params.maxRequests) {
    memoryRateMap.set(memKey, current);
    return true;
  }
  current.push(now);
  memoryRateMap.set(memKey, current);
  return false;
}

export function resolveNotifyRecipients(settingsNotify?: string): string[] {
  const rawList = [process.env.NOTIFY_EMAIL || '', settingsNotify || '', ADMIN_EMAIL]
    .join(',')
    .split(',')
    .map((s) => s.trim())
    .filter((s) => isValidEmail(s));

  const deduped: string[] = [];
  for (const addr of rawList) {
    if (!deduped.some((existing) => existing.toLowerCase() === addr.toLowerCase())) {
      deduped.push(addr);
    }
    if (deduped.length >= 2) break;
  }
  return deduped.length > 0 ? deduped : [ADMIN_EMAIL];
}

function formatPakistanTime(date: Date): string {
  try {
    return `${new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Karachi',
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(date)} PKT`;
  } catch {
    return date.toISOString();
  }
}

async function sendViaResendWithRetry(params: {
  apiKey: string;
  from: string;
  to: string[];
  replyTo?: string;
  subject: string;
  html: string;
  maxAttempts?: number;
}): Promise<{ ok: boolean; attempts: number; error?: string }> {
  const maxAttempts = params.maxAttempts ?? 3;
  let lastError = '';

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const resp = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${params.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: params.from,
          to: params.to,
          ...(params.replyTo ? { reply_to: params.replyTo } : {}),
          subject: params.subject,
          html: params.html,
        }),
      });

      if (resp.ok) {
        return { ok: true, attempts: attempt };
      }

      const bodyText = await resp.text().catch(() => '');
      lastError = `Resend HTTP ${resp.status}: ${bodyText.slice(0, 220)}`;
      console.error(`[RESEND ATTEMPT ${attempt}/${maxAttempts} FAILED]:`, lastError);

      // Do not retry non-transient 400/401/403/422 payload errors except 429 rate limit
      if (resp.status >= 400 && resp.status < 500 && resp.status !== 429) {
        return { ok: false, attempts: attempt, error: lastError };
      }
    } catch (err) {
      lastError = err instanceof Error ? err.message : String(err);
      console.error(`[RESEND ATTEMPT ${attempt}/${maxAttempts} EXCEPTION]:`, lastError);
    }

    if (attempt < maxAttempts) {
      await new Promise((r) => setTimeout(r, attempt * 450));
    }
  }

  return { ok: false, attempts: maxAttempts, error: lastError || 'Email delivery failed.' };
}

export interface DispatchEmailPayload {
  inquiryId: string;
  name: string;
  email: string;
  phone?: string;
  service: string;
  budget: string;
  message: string;
  source: 'Contact form' | 'AI chat';
  transcript?: string;
  createdAtDate?: Date;
}

export async function dispatchInquiryNotifications(
  payload: DispatchEmailPayload,
): Promise<{
  emailStatus: 'sent' | 'failed';
  emailError?: string;
  emailAttempts: number;
  visitorConfirmed: boolean;
}> {
  const ctx = await getStudioContext();
  const settings = ctx.settings;
  const resendKey = process.env.RESEND_API_KEY?.trim();
  const fromEmail =
    process.env.FROM_EMAIL?.trim() || 'Awais Digital Studio <onboarding@resend.dev>';
  const siteUrl = (
    process.env.SITE_URL ||
    process.env.VITE_SITE_URL ||
    settings.siteUrl ||
    'https://www.awaisdigitalstudio.com'
  ).replace(/\/+$/, '');

  const recipients = resolveNotifyRecipients(settings.notifyEmails);
  const pktTimestamp = formatPakistanTime(payload.createdAtDate || new Date());

  const safeName = escapeHtml(payload.name);
  const safeEmail = escapeHtml(payload.email);
  const safePhone = payload.phone ? escapeHtml(payload.phone) : '';
  const safeService = escapeHtml(payload.service);
  const safeBudget = escapeHtml(payload.budget);
  const safeMessage = escapeHtml(payload.message);
  const safeSource = escapeHtml(payload.source);
  const safeTranscript = payload.transcript ? escapeHtml(payload.transcript) : '';

  const adminInquiryUrl = `${siteUrl}/admin?tab=inquiries&id=${encodeURIComponent(payload.inquiryId)}`;
  const mailtoReplyUrl = `mailto:${encodeURIComponent(payload.email)}?subject=${encodeURIComponent(
    `Re: ${payload.service} - Awais Digital Studio`,
  )}`;

  const ownerHtml = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 620px; margin: 0 auto; padding: 24px; background: #F6F8FB;">
      <div style="background: #FFFFFF; border: 1px solid #E3E9F2; border-radius: 12px; overflow: hidden;">
        <div style="background: #0B1F3A; padding: 22px 24px; color: #FFFFFF;">
          <p style="margin: 0 0 6px; font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; color: #9CC3E8;">
            Awais Digital Studio &middot; ${safeSource} &middot; ${escapeHtml(pktTimestamp)}
          </p>
          <h1 style="margin: 0; font-size: 20px; font-weight: 600; line-height: 1.3; color: #FFFFFF;">
            New inquiry: ${safeName} &ndash; ${safeService}
          </h1>
        </div>
        <div style="padding: 24px; color: #0B1F3A;">
          <table style="width: 100%; border-collapse: collapse; font-size: 14px; margin-bottom: 20px;">
            <tr style="border-bottom: 1px solid #E3E9F2;">
              <td style="padding: 10px 0; color: #5B6B82; width: 130px;">Name</td>
              <td style="padding: 10px 0; font-weight: 600;">${safeName}</td>
            </tr>
            <tr style="border-bottom: 1px solid #E3E9F2;">
              <td style="padding: 10px 0; color: #5B6B82;">Email</td>
              <td style="padding: 10px 0;"><a href="mailto:${safeEmail}" style="color: #0B1F3A; font-weight: 600;">${safeEmail}</a></td>
            </tr>
            ${
              safePhone
                ? `<tr style="border-bottom: 1px solid #E3E9F2;">
                     <td style="padding: 10px 0; color: #5B6B82;">Phone / WhatsApp</td>
                     <td style="padding: 10px 0; font-weight: 600;">${safePhone}</td>
                   </tr>`
                : ''
            }
            <tr style="border-bottom: 1px solid #E3E9F2;">
              <td style="padding: 10px 0; color: #5B6B82;">Service</td>
              <td style="padding: 10px 0; font-weight: 600;">${safeService}</td>
            </tr>
            <tr style="border-bottom: 1px solid #E3E9F2;">
              <td style="padding: 10px 0; color: #5B6B82;">Budget</td>
              <td style="padding: 10px 0;">${safeBudget}</td>
            </tr>
            <tr style="border-bottom: 1px solid #E3E9F2;">
              <td style="padding: 10px 0; color: #5B6B82;">Source</td>
              <td style="padding: 10px 0;">${safeSource}</td>
            </tr>
            <tr style="border-bottom: 1px solid #E3E9F2;">
              <td style="padding: 10px 0; color: #5B6B82;">Submitted</td>
              <td style="padding: 10px 0;">${escapeHtml(pktTimestamp)}</td>
            </tr>
          </table>

          <div style="background: #F6F8FB; padding: 16px; border-radius: 8px; border: 1px solid #E3E9F2; margin-bottom: 20px;">
            <p style="margin: 0 0 6px; font-size: 12px; font-weight: 600; color: #5B6B82;">Project Message</p>
            <p style="margin: 0; font-size: 14px; line-height: 1.6; white-space: pre-wrap; color: #0B1F3A;">${safeMessage}</p>
          </div>

          ${
            safeTranscript
              ? `<div style="background: #F6F8FB; padding: 16px; border-radius: 8px; border: 1px solid #E3E9F2; margin-bottom: 20px;">
                   <p style="margin: 0 0 6px; font-size: 12px; font-weight: 600; color: #5B6B82;">AI Chat Transcript</p>
                   <pre style="margin: 0; font-family: inherit; font-size: 13px; line-height: 1.55; white-space: pre-wrap; color: #0B1F3A;">${safeTranscript}</pre>
                 </div>`
              : ''
          }

          <div style="margin-top: 22px;">
            <a href="${mailtoReplyUrl}" style="display: inline-block; background: #0B1F3A; color: #FFFFFF; padding: 11px 18px; border-radius: 8px; text-decoration: none; font-size: 13px; font-weight: 600; margin-right: 10px;">
              Reply by email
            </a>
            <a href="${adminInquiryUrl}" style="display: inline-block; background: #FFFFFF; color: #0B1F3A; border: 1px solid #0B1F3A; padding: 10px 18px; border-radius: 8px; text-decoration: none; font-size: 13px; font-weight: 600;">
              Open in admin
            </a>
          </div>
        </div>
      </div>
    </div>
  `;

  if (!resendKey) {
    console.error('[EMAIL ERROR]: RESEND_API_KEY is not configured.');
    return {
      emailStatus: 'failed',
      emailError: 'RESEND_API_KEY is not configured on the server.',
      emailAttempts: 0,
      visitorConfirmed: false,
    };
  }

  const ownerRes = await sendViaResendWithRetry({
    apiKey: resendKey,
    from: fromEmail,
    to: recipients,
    replyTo: payload.email,
    subject: `New inquiry: ${payload.name} - ${payload.service}`,
    html: ownerHtml,
    maxAttempts: 3,
  });

  let visitorConfirmed = false;
  const shouldConfirmVisitor = settings.visitorConfirmationEnabled !== false;
  if (shouldConfirmVisitor && payload.email && payload.email !== ADMIN_EMAIL) {
    const visitorHtml = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 580px; margin: 0 auto; padding: 24px; background: #F6F8FB;">
        <div style="background: #FFFFFF; border: 1px solid #E3E9F2; border-radius: 12px; padding: 28px; color: #0B1F3A;">
          <p style="margin: 0 0 8px; font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.08em; color: #5B6B82;">
            Awais Digital Studio
          </p>
          <h1 style="margin: 0 0 14px; font-size: 22px; font-weight: 600; color: #0B1F3A;">
            Thanks, ${safeName}.
          </h1>
          <p style="margin: 0 0 14px; font-size: 15px; line-height: 1.6; color: #5B6B82;">
            Thanks, I received your inquiry and will reply within 24 hours.
          </p>
          <div style="background: #F6F8FB; border: 1px solid #E3E9F2; border-radius: 8px; padding: 14px 16px; margin-bottom: 18px; font-size: 13px; color: #0B1F3A;">
            <div><strong>Service:</strong> ${safeService}</div>
            <div style="margin-top: 4px;"><strong>Budget:</strong> ${safeBudget}</div>
          </div>
          <p style="margin: 0 0 18px; font-size: 14px; line-height: 1.6; color: #5B6B82;">
            If you need a quicker reply, message me on WhatsApp at <strong style="color: #0B1F3A;">${escapeHtml(
              settings.phone || '+92 333 6343580',
            )}</strong>.
          </p>
          <p style="margin: 0; font-size: 13px; color: #5B6B82;">
            Awais Digital Studio &middot; Islamabad, Pakistan
          </p>
        </div>
      </div>
    `;

    const visitorRes = await sendViaResendWithRetry({
      apiKey: resendKey,
      from: fromEmail,
      to: [payload.email],
      replyTo: recipients[0],
      subject: 'We received your inquiry - Awais Digital Studio',
      html: visitorHtml,
      maxAttempts: 2,
    });
    visitorConfirmed = visitorRes.ok;
  }

  return {
    emailStatus: ownerRes.ok ? 'sent' : 'failed',
    ...(ownerRes.error ? { emailError: ownerRes.error } : {}),
    emailAttempts: ownerRes.attempts,
    visitorConfirmed,
  };
}

export async function saveAndNotifyInquiry(input: {
  name: string;
  email: string;
  phone?: string;
  service: string;
  budget: string;
  message: string;
  source: 'Contact form' | 'AI chat';
  sourcePage?: string;
  transcript?: string;
}): Promise<{
  saved: boolean;
  inquiryId: string;
  emailStatus: 'sent' | 'failed' | 'pending';
  emailError?: string;
  visitorConfirmed: boolean;
}> {
  const db = getAdminDb();
  if (!db) {
    throw new Error('Firebase Admin service account is not configured on the server.');
  }

  const inquiryId = `inq_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;
  const docData: Record<string, any> = {
    name: input.name.slice(0, 120),
    email: input.email.slice(0, 160),
    service: input.service.slice(0, 120),
    budget: input.budget.slice(0, 80),
    message: input.message.slice(0, 3000),
    status: 'New',
    source: input.source,
    sourcePage: (input.sourcePage || (input.source === 'AI chat' ? '/chat' : '/contact')).slice(0, 120),
    emailStatus: 'pending',
    emailAttempts: 0,
    createdAt: FieldValue.serverTimestamp(),
  };
  if (input.phone) {
    docData.phone = input.phone.slice(0, 40);
  }
  if (input.transcript) {
    docData.transcript = input.transcript.slice(0, 14800);
  }

  // Save inquiry to Firestore FIRST before sending email
  await db.collection('inquiries').doc(inquiryId).set(docData);

  const notifyResult = await dispatchInquiryNotifications({
    inquiryId,
    name: input.name,
    email: input.email,
    phone: input.phone,
    service: input.service,
    budget: input.budget,
    message: input.message,
    source: input.source,
    transcript: input.transcript,
    createdAtDate: new Date(),
  });

  await db
    .collection('inquiries')
    .doc(inquiryId)
    .update({
      emailStatus: notifyResult.emailStatus,
      emailAttempts: notifyResult.emailAttempts,
      emailError: notifyResult.emailError ? notifyResult.emailError.slice(0, 400) : '',
      emailLastAttemptAt: new Date().toISOString(),
    });

  return {
    saved: true,
    inquiryId,
    emailStatus: notifyResult.emailStatus,
    emailError: notifyResult.emailError,
    visitorConfirmed: notifyResult.visitorConfirmed,
  };
}
