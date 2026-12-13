import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getStudioContext } from '../_lib/studioContext';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  const ctx = await getStudioContext();
  const siteKey =
    process.env.VITE_TURNSTILE_SITE_KEY?.trim() || ctx.settings?.turnstileSiteKey || '';

  res.setHeader('Cache-Control', 'no-store');
  return res.status(200).json({
    enabled: ctx.settings?.chatEnabled !== false,
    turnstileRequired: Boolean(process.env.TURNSTILE_SECRET_KEY?.trim()),
    turnstileSiteKey: siteKey,
  });
}
