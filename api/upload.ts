import crypto from 'crypto';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getAdminStorage, verifyAdminRequest } from './_lib/firebaseAdmin';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  const admin = await verifyAdminRequest(req);
  if (!admin) {
    return res.status(401).json({ error: 'Administrator sign-in is required to upload files.' });
  }

  const { imageBase64, filename, contentType } = (req.body || {}) as {
    imageBase64?: string;
    filename?: string;
    contentType?: string;
  };

  if (!imageBase64 || typeof imageBase64 !== 'string') {
    return res.status(400).json({ error: 'No image data provided.' });
  }

  const storage = getAdminStorage();
  if (!storage) {
    return res.status(500).json({
      error: 'Firebase Storage Admin SDK is not configured on the server.',
    });
  }

  try {
    const cleanName = String(filename || 'upload.png').replace(/[^a-zA-Z0-9._-]/g, '_');
    const rawExt = (cleanName.split('.').pop() || 'png').toLowerCase();
    const allowedExt = ['jpg', 'jpeg', 'png', 'webp', 'svg'];
    if (!allowedExt.includes(rawExt)) {
      return res.status(400).json({ error: 'Unsupported file extension.' });
    }

    const mimeMap: Record<string, string> = {
      jpg: 'image/jpeg',
      jpeg: 'image/jpeg',
      png: 'image/png',
      webp: 'image/webp',
      svg: 'image/svg+xml',
    };
    const resolvedMime =
      typeof contentType === 'string' && contentType.startsWith('image/')
        ? contentType
        : mimeMap[rawExt] || 'image/png';

    const cleanBase64 = imageBase64.replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, '');
    const buffer = Buffer.from(cleanBase64, 'base64');
    if (buffer.length > 5 * 1024 * 1024) {
      return res.status(400).json({ error: 'Image must be 5 MB or smaller.' });
    }

    const bucket = storage.bucket();
    const token = crypto.randomUUID();
    const objectPath = `studio-media/asset_${Date.now()}_${cleanName}`;
    const file = bucket.file(objectPath);

    await file.save(buffer, {
      metadata: {
        contentType: resolvedMime,
        metadata: {
          firebaseStorageDownloadTokens: token,
        },
      },
    });

    const downloadUrl = `https://firebasestorage.googleapis.com/v0/b/${bucket.name}/o/${encodeURIComponent(
      objectPath,
    )}?alt=media&token=${token}`;

    return res.status(200).json({ success: true, url: downloadUrl, storagePath: objectPath });
  } catch (err) {
    console.error('[UPLOAD API ERROR]:', err);
    return res.status(500).json({ error: 'Failed to upload image to Firebase Storage.' });
  }
}
