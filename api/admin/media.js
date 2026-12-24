import { requireAuth } from '../_lib/auth.js';
import {
  detectMediaFormat,
  isStorageConfigured,
  MAX_MEDIA_BYTES,
  readBinaryBody,
  uploadMediaFile,
} from '../_lib/githubStore.js';

export const config = {
  api: {
    bodyParser: false,
  },
};

export default async function handler(req, res) {
  const session = requireAuth(req, res);
  if (!session) return;

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  if (!isStorageConfigured()) {
    return res.status(503).json({
      error: 'GitHub storage is not configured. Add GITHUB_TOKEN in Vercel.',
    });
  }

  try {
    const rawHeader = req.headers['x-filename'] || 'media';
    let filename = 'media';
    try {
      filename = decodeURIComponent(String(rawHeader));
    } catch (_err) {
      filename = String(rawHeader);
    }

    const buffer = await readBinaryBody(req, MAX_MEDIA_BYTES);
    if (!buffer.length) return res.status(400).json({ error: 'Empty file uploaded.' });

    const detected = detectMediaFormat(buffer);
    if (!detected) {
      return res.status(400).json({
        error: 'Unsupported format. Upload PNG, JPG, GIF, WebP, MP4, WebM, or MOV (max 4 MB).',
      });
    }

    const uploaded = await uploadMediaFile(buffer, filename, detected.ext);
    return res.status(201).json({
      kind: detected.kind,
      mime: detected.mime,
      path: uploaded.path,
      sha: uploaded.sha,
      filename: uploaded.filename,
      size: uploaded.size,
      url: `/api/portfolio?media=1&path=${encodeURIComponent(uploaded.path)}`,
    });
  } catch (err) {
    console.error('POST /api/admin/media error:', err);
    return res.status(err.statusCode || 500).json({
      error: err.message || 'Failed to upload media.',
    });
  }
}
