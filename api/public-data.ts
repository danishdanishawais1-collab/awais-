import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getStudioContext, sanitizePublicSettings } from './_lib/studioContext';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  try {
    const ctx = await getStudioContext();
    res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300');
    return res.status(200).json({
      services: ctx.services,
      packages: ctx.packages,
      portfolio: ctx.portfolio,
      testimonials: ctx.testimonials,
      faqs: ctx.faqs,
      knowledgeBase: ctx.knowledgeBase,
      settings: sanitizePublicSettings(ctx.settings),
    });
  } catch (err) {
    console.error('[PUBLIC DATA API ERROR]:', err);
    return res.status(500).json({ error: 'Could not load public studio data.' });
  }
}
