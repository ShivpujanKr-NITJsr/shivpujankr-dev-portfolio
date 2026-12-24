import crypto from 'crypto';

const COOKIE_NAME = 'sk_v2_admin';
const SESSION_TTL_SECONDS = 60 * 60 * 24; // 24h

function safeEqual(a, b) {
  const hashA = crypto.createHash('sha256').update(String(a || '')).digest();
  const hashB = crypto.createHash('sha256').update(String(b || '')).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function getAuthConfig() {
  return {
    email: (process.env.ADMIN_EMAIL || '').trim().toLowerCase(),
    password: process.env.ADMIN_PASSWORD || '',
    passwordHash: (process.env.ADMIN_PASSWORD_HASH || '').trim().toLowerCase(),
    secret: process.env.AUTH_SECRET || '',
  };
}

export function isAuthConfigured() {
  const { email, password, passwordHash, secret } = getAuthConfig();
  return Boolean(email && secret && (password || passwordHash));
}

function verifyPassword(inputPassword) {
  const { password, passwordHash } = getAuthConfig();
  const candidate = String(inputPassword || '');
  if (!candidate) return false;

  if (passwordHash) {
    if (passwordHash.includes(':')) {
      const [salt, storedHex] = passwordHash.split(':');
      if (!salt || !storedHex) return false;
      const derived = crypto.scryptSync(candidate, salt, 64).toString('hex');
      return safeEqual(derived, storedHex);
    }
    const shaHex = crypto.createHash('sha256').update(candidate).digest('hex');
    return safeEqual(shaHex, passwordHash);
  }

  return password ? safeEqual(candidate, password) : false;
}

export function verifyCredentials(inputEmail, inputPassword) {
  const { email } = getAuthConfig();
  if (!isAuthConfigured()) return false;
  return (
    safeEqual(String(inputEmail || '').trim().toLowerCase(), email) &&
    verifyPassword(inputPassword)
  );
}

function signPayload(payloadBase64) {
  const { secret } = getAuthConfig();
  return crypto
    .createHmac('sha256', secret)
    .update(payloadBase64)
    .digest('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
}

export function createSessionToken(email) {
  const payload = {
    email,
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
  const payloadBase64 = Buffer.from(JSON.stringify(payload), 'utf8')
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
  return `${payloadBase64}.${signPayload(payloadBase64)}`;
}

function parseCookies(req) {
  const header = req.headers?.cookie || '';
  const cookies = {};
  header.split(';').forEach((pair) => {
    const idx = pair.indexOf('=');
    if (idx === -1) return;
    const key = pair.slice(0, idx).trim();
    const val = pair.slice(idx + 1).trim();
    try {
      cookies[key] = decodeURIComponent(val);
    } catch (_err) {
      cookies[key] = val;
    }
  });
  return cookies;
}

export function getSession(req) {
  if (!isAuthConfigured()) return null;
  const token = parseCookies(req)[COOKIE_NAME];
  if (!token) return null;
  const parts = String(token).split('.');
  if (parts.length !== 2) return null;
  const [payloadBase64, signature] = parts;
  if (!safeEqual(signature, signPayload(payloadBase64))) return null;

  try {
    const padded = payloadBase64.replace(/-/g, '+').replace(/_/g, '/');
    const payload = JSON.parse(Buffer.from(padded, 'base64').toString('utf8'));
    if (!payload.exp || payload.exp <= Math.floor(Date.now() / 1000)) return null;
    const { email } = getAuthConfig();
    if (!safeEqual(String(payload.email || '').toLowerCase(), email)) return null;
    return payload;
  } catch (_err) {
    return null;
  }
}

function isSecureRequest(req) {
  const proto = req.headers?.['x-forwarded-proto'];
  if (proto) return proto.split(',')[0].trim() === 'https';
  return process.env.NODE_ENV === 'production';
}

export function setSessionCookie(req, res, token) {
  const secure = isSecureRequest(req) ? '; Secure' : '';
  res.setHeader(
    'Set-Cookie',
    `${COOKIE_NAME}=${encodeURIComponent(
      token
    )}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${SESSION_TTL_SECONDS}${secure}`
  );
}

export function clearSessionCookie(req, res) {
  const secure = isSecureRequest(req) ? '; Secure' : '';
  res.setHeader(
    'Set-Cookie',
    `${COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secure}`
  );
}

export function requireAuth(req, res) {
  if (!isAuthConfigured()) {
    res.status(503).json({
      error:
        'Admin authentication is not configured. Add ADMIN_EMAIL, ADMIN_PASSWORD (or ADMIN_PASSWORD_HASH), and AUTH_SECRET in Vercel Environment Variables.',
    });
    return null;
  }
  const session = getSession(req);
  if (!session) {
    res.status(401).json({ error: 'Unauthorized. Please log in.' });
    return null;
  }
  return session;
}
