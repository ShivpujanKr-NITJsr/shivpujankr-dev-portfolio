import {
  clearSessionCookie,
  createSessionToken,
  getSession,
  isAuthConfigured,
  setSessionCookie,
  verifyCredentials,
} from '../_lib/auth.js';
import { readJsonBody } from '../_lib/githubStore.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method === 'GET') {
    if (!isAuthConfigured()) {
      return res.status(200).json({ authenticated: false, authConfigured: false });
    }
    const session = getSession(req);
    return res.status(200).json({
      authenticated: Boolean(session),
      authConfigured: true,
      email: session?.email || '',
    });
  }

  if (req.method === 'DELETE') {
    clearSessionCookie(req, res);
    return res.status(200).json({ ok: true });
  }

  if (req.method === 'POST') {
    try {
      const body = await readJsonBody(req);
      if (body.action === 'logout') {
        clearSessionCookie(req, res);
        return res.status(200).json({ ok: true });
      }

      if (!isAuthConfigured()) {
        return res.status(503).json({
          error:
            'Admin login is not configured yet. Add ADMIN_EMAIL, ADMIN_PASSWORD (or ADMIN_PASSWORD_HASH), and AUTH_SECRET in Vercel Environment Variables.',
        });
      }

      const email = String(body.email || '').trim().toLowerCase();
      const password = String(body.password || '');
      if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required.' });
      }
      if (!verifyCredentials(email, password)) {
        return res.status(401).json({ error: 'Invalid email or password.' });
      }

      setSessionCookie(req, res, createSessionToken(email));
      return res.status(200).json({ authenticated: true, email });
    } catch (err) {
      console.error('POST /api/admin/auth error:', err);
      return res.status(400).json({ error: 'Invalid request.' });
    }
  }

  res.setHeader('Allow', 'GET, POST, DELETE');
  return res.status(405).json({ error: 'Method not allowed.' });
}
