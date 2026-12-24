import crypto from 'crypto';
import { EXPERIENCE, PROFILE, PROJECTS } from '../../src/data/portfolioData.js';

export const MAX_MEDIA_BYTES = 4 * 1024 * 1024; // 4 MB (Vercel body limit)
const ALLOWED_TRACKS = new Set(['golang', 'mern', 'java', 'blockchain']);
const ALLOWED_LINK_TYPES = new Set(['github', 'live', 'npm', 'playstore', 'demo', 'custom']);
const ALLOWED_PROJECT_CATEGORIES = new Set([
  'Blockchain & Go',
  'Full Stack',
  'Tools & npm',
  'Mobile & Java',
]);

export function getGithubConfig() {
  const token = (process.env.GITHUB_TOKEN || '').trim();
  const owner = (process.env.GITHUB_OWNER || 'ShivpujanKr-NITJsr').trim();
  const repo = (process.env.GITHUB_REPO || 'shivpujankr-dev-portfolio').trim();
  const branch = (process.env.GITHUB_BRANCH || 'main').trim();
  const dataDir = (process.env.GITHUB_DATA_DIR || 'portfolio-data')
    .trim()
    .replace(/^\/+|\/+$/g, '');
  return {
    token,
    owner,
    repo,
    branch,
    dataDir,
    configPath: `${dataDir}/config.json`,
    mediaDir: `${dataDir}/media`,
  };
}

export function isStorageConfigured() {
  const { token, owner, repo, branch } = getGithubConfig();
  return Boolean(token && owner && repo && branch);
}

function encodeRepoPath(repoPath) {
  return String(repoPath)
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/');
}

function githubApiUrl(repoPath) {
  const { owner, repo } = getGithubConfig();
  return `https://api.github.com/repos/${encodeURIComponent(
    owner
  )}/${encodeURIComponent(repo)}/contents/${encodeRepoPath(repoPath)}`;
}

function githubHeaders({ accept = 'application/vnd.github+json', requireToken = false } = {}) {
  const { token } = getGithubConfig();
  if (requireToken && !token) {
    throw new Error('GitHub storage is not configured. Add GITHUB_TOKEN in Vercel.');
  }
  const headers = {
    Accept: accept,
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'shivpujankr-portfolio-v2-admin',
  };
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
}

export function isValidHttpUrl(value) {
  try {
    const parsed = new URL(String(value || '').trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch (_err) {
    return false;
  }
}

export function isSafeMediaPath(repoPath) {
  const { mediaDir } = getGithubConfig();
  const normalized = String(repoPath || '').replace(/^\/+/, '');
  return (
    normalized.startsWith(`${mediaDir}/`) &&
    !normalized.includes('..') &&
    !normalized.includes('\\')
  );
}

export function detectMediaFormat(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) return null;
  // PNG
  if (buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47) {
    return { kind: 'image', mime: 'image/png', ext: '.png' };
  }
  // JPEG
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { kind: 'image', mime: 'image/jpeg', ext: '.jpg' };
  }
  // GIF
  const gif = buffer.subarray(0, 6).toString('ascii');
  if (gif === 'GIF87a' || gif === 'GIF89a') {
    return { kind: 'image', mime: 'image/gif', ext: '.gif' };
  }
  // WebP
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return { kind: 'image', mime: 'image/webp', ext: '.webp' };
  }
  // WebM
  if (buffer[0] === 0x1a && buffer[1] === 0x45 && buffer[2] === 0xdf && buffer[3] === 0xa3) {
    return { kind: 'video', mime: 'video/webm', ext: '.webm' };
  }
  // MP4 / MOV
  if (buffer.subarray(4, 8).toString('ascii') === 'ftyp') {
    const brand = buffer.subarray(8, 12).toString('ascii').toLowerCase();
    return brand === 'qt  '
      ? { kind: 'video', mime: 'video/quicktime', ext: '.mov' }
      : { kind: 'video', mime: 'video/mp4', ext: '.mp4' };
  }
  return null;
}

export function sanitizeFilename(rawName, fallbackExt) {
  const base = String(rawName || `file${fallbackExt}`).trim().split(/[\\/]/).pop() || `file${fallbackExt}`;
  const cleaned = base.replace(/[^a-zA-Z0-9._-]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 80);
  if (!cleaned) return `file${fallbackExt}`;
  return cleaned.includes('.') ? cleaned : `${cleaned}${fallbackExt}`;
}

export function createDefaultConfig() {
  return {
    profileOverrides: {
      headline: PROFILE.headline,
      availability: PROFILE.availability,
      location: PROFILE.location,
      email: PROFILE.email,
      phone: PROFILE.phone,
      summary: PROFILE.summary,
      linkedin: PROFILE.socials.linkedin,
      github: PROFILE.socials.github,
      npm: PROFILE.socials.npm,
    },
    resumeOverrides: {},
    experience: EXPERIENCE.map((e) => ({
      ...e,
      visible: e.visible !== false,
      highlights: e.highlights.map((h) => ({ ...h, points: [...h.points] })),
      tags: [...(e.tags || [])],
      tracks: [...(e.tracks || [])],
    })),
    projects: PROJECTS.map((p) => ({
      ...p,
      visible: p.visible !== false,
      highlights: [...(p.highlights || [])],
      tags: [...(p.tags || [])],
      tracks: [...(p.tracks || [])],
      links: (p.links || []).map((l) => ({ ...l })),
    })),
    updatedAt: null,
  };
}

function normalizeTracks(raw) {
  if (!Array.isArray(raw)) return [];
  return [...new Set(raw.map((t) => String(t).trim().toLowerCase()).filter((t) => ALLOWED_TRACKS.has(t)))];
}

export function sanitizeResumeOverride(trackId, input) {
  const id = String(trackId || '').trim().toLowerCase();
  const validIds = new Set(['all', 'golang', 'mern', 'java', 'blockchain']);
  if (!validIds.has(id)) {
    throw new Error('Invalid resume track ID.');
  }
  return {
    trackId: id,
    override: {
      headline: String(input?.headline || '').trim().slice(0, 180),
      summary: String(input?.summary || '').trim().slice(0, 1400),
    },
  };
}

export function sanitizeProfileOverrides(input, existing) {
  const next = {
    headline: String(input?.headline ?? existing.headline ?? PROFILE.headline).trim().slice(0, 120),
    availability: String(input?.availability ?? existing.availability ?? PROFILE.availability).trim().slice(0, 120),
    location: String(input?.location ?? existing.location ?? PROFILE.location).trim().slice(0, 120),
    email: String(input?.email ?? existing.email ?? PROFILE.email).trim().slice(0, 160),
    phone: String(input?.phone ?? existing.phone ?? PROFILE.phone).trim().slice(0, 40),
    summary: String(input?.summary ?? existing.summary ?? PROFILE.summary).trim().slice(0, 1200),
    linkedin: String(input?.linkedin ?? existing.linkedin ?? PROFILE.socials.linkedin).trim(),
    github: String(input?.github ?? existing.github ?? PROFILE.socials.github).trim(),
    npm: String(input?.npm ?? existing.npm ?? PROFILE.socials.npm).trim(),
  };

  for (const field of ['linkedin', 'github', 'npm']) {
    if (next[field] && !isValidHttpUrl(next[field])) {
      throw new Error(`Invalid ${field} URL. Must start with http:// or https://`);
    }
  }
  return next;
}

export function sanitizeCompany(input, existing = null) {
  const company = String(input?.company ?? existing?.company ?? '').trim();
  const role = String(input?.role ?? existing?.role ?? '').trim();
  const period = String(input?.period ?? existing?.period ?? '').trim();
  if (!company) throw new Error('Company name is required.');
  if (!role) throw new Error('Role / Job title is required.');
  if (!period) throw new Error('Time period is required.');

  const rawHighlights = input?.highlights !== undefined ? input.highlights : existing?.highlights || [];
  const highlights = Array.isArray(rawHighlights)
    ? rawHighlights
        .map((h) => ({
          project: String(h?.project || '').trim().slice(0, 180) || 'Key Contributions',
          points: Array.isArray(h?.points)
            ? h.points.map((pt) => String(pt || '').trim()).filter(Boolean).slice(0, 12)
            : [],
        }))
        .filter((h) => h.points.length > 0)
    : [];

  const tags = Array.isArray(input?.tags)
    ? input.tags.map((t) => String(t).trim()).filter(Boolean).slice(0, 20)
    : existing?.tags || [];

  return {
    id: existing?.id || `exp-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
    company: company.slice(0, 140),
    role: role.slice(0, 140),
    period: period.slice(0, 80),
    location: String(input?.location ?? existing?.location ?? '').trim().slice(0, 120),
    type: String(input?.type ?? existing?.type ?? 'Full-time').trim().slice(0, 40),
    current: input?.current !== undefined ? Boolean(input.current) : Boolean(existing?.current),
    visible: input?.visible !== undefined ? Boolean(input.visible) : existing?.visible !== false,
    summary: String(input?.summary ?? existing?.summary ?? '').trim().slice(0, 600),
    highlights,
    subtleNote: String(input?.subtleNote ?? existing?.subtleNote ?? '').trim().slice(0, 400),
    tags,
    tracks: input?.tracks !== undefined ? normalizeTracks(input.tracks) : existing?.tracks || [],
  };
}

export function sanitizeProject(input, existing = null) {
  const title = String(input?.title ?? existing?.title ?? '').trim();
  const shortDesc = String(input?.shortDesc ?? existing?.shortDesc ?? input?.description ?? existing?.description ?? '').trim();
  if (!title) throw new Error('Project title is required.');
  if (!shortDesc) throw new Error('Project description is required.');

  const rawCategory = String(input?.category ?? existing?.category ?? 'Full Stack').trim();
  const category = ALLOWED_PROJECT_CATEGORIES.has(rawCategory) ? rawCategory : 'Full Stack';
  const mediaType = String(input?.mediaType ?? existing?.mediaType ?? 'image').toLowerCase() === 'video' ? 'video' : 'image';
  const videoPlayMode = String(input?.videoPlayMode ?? existing?.videoPlayMode ?? 'loop').toLowerCase() === 'click' ? 'click' : 'loop';

  const imagePath = String(input?.imagePath ?? existing?.imagePath ?? '').trim();
  if (imagePath && !isSafeMediaPath(imagePath)) throw new Error('Invalid image path.');
  const videoPath = String(input?.videoPath ?? existing?.videoPath ?? '').trim();
  if (videoPath && !isSafeMediaPath(videoPath)) throw new Error('Invalid video path.');

  const imageSrc = String(input?.imageSrc ?? existing?.imageSrc ?? '').trim();
  if (imageSrc && !imageSrc.startsWith('/') && !isValidHttpUrl(imageSrc)) {
    throw new Error('Invalid image URL.');
  }
  const videoSrc = String(input?.videoSrc ?? existing?.videoSrc ?? '').trim();
  if (videoSrc && !videoSrc.startsWith('/') && !isValidHttpUrl(videoSrc)) {
    throw new Error('Invalid video URL.');
  }

  const rawLinks = input?.links !== undefined ? input.links : existing?.links || [];
  const links = [];
  if (Array.isArray(rawLinks)) {
    for (const l of rawLinks) {
      const url = String(l?.url || '').trim();
      if (!url) continue;
      if (!isValidHttpUrl(url)) throw new Error(`Invalid URL: ${url}`);
      const type = ALLOWED_LINK_TYPES.has(String(l?.type || '').toLowerCase())
        ? String(l.type).toLowerCase()
        : 'custom';
      const defaultLabels = { github: 'GitHub', live: 'Live', npm: 'npm', playstore: 'Play Store', demo: 'Demo', custom: 'View Link' };
      links.push({
        type,
        label: String(l?.label || '').trim().slice(0, 40) || defaultLabels[type],
        url,
      });
    }
  }

  const tags = Array.isArray(input?.tags)
    ? input.tags.map((t) => String(t).trim()).filter(Boolean).slice(0, 16)
    : existing?.tags || [];

  const highlights = Array.isArray(input?.highlights)
    ? input.highlights.map((h) => String(h).trim()).filter(Boolean).slice(0, 10)
    : existing?.highlights || [];

  return {
    id: existing?.id || `proj-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
    title: title.slice(0, 120),
    category,
    featured: input?.featured !== undefined ? Boolean(input.featured) : Boolean(existing?.featured),
    visible: input?.visible !== undefined ? Boolean(input.visible) : existing?.visible !== false,
    mediaType,
    videoPlayMode,
    imageSrc,
    videoSrc,
    imagePath,
    videoPath,
    imageSha: imagePath ? (input?.imageSha || existing?.imageSha || null) : null,
    videoSha: videoPath ? (input?.videoSha || existing?.videoSha || null) : null,
    shortDesc: shortDesc.slice(0, 320),
    description: String(input?.description ?? existing?.description ?? shortDesc).trim().slice(0, 2000),
    highlights,
    tags,
    tracks: input?.tracks !== undefined ? normalizeTracks(input.tracks) : existing?.tracks || [],
    links: links.slice(0, 8),
  };
}

async function getFileMeta(repoPath) {
  const { branch } = getGithubConfig();
  const res = await fetch(`${githubApiUrl(repoPath)}?ref=${encodeURIComponent(branch)}`, {
    method: 'GET',
    headers: githubHeaders(),
    cache: 'no-store',
  });
  if (res.status === 404) return null;
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`GitHub read failed (${res.status}): ${text.slice(0, 180)}`);
  }
  return res.json();
}

export async function getConfig() {
  const { configPath } = getGithubConfig();
  const meta = await getFileMeta(configPath);
  if (!meta) return createDefaultConfig();

  let raw = '';
  if (meta.content) {
    raw = Buffer.from(meta.content.replace(/\s+/g, ''), 'base64').toString('utf8');
  } else {
    const { branch } = getGithubConfig();
    const res = await fetch(`${githubApiUrl(configPath)}?ref=${encodeURIComponent(branch)}`, {
      headers: githubHeaders({ accept: 'application/vnd.github.raw+json' }),
      cache: 'no-store',
    });
    if (!res.ok) throw new Error(`Failed reading config.json (${res.status})`);
    raw = await res.text();
  }

  const parsed = JSON.parse(raw);
  const defaults = createDefaultConfig();
  return {
    profileOverrides: { ...defaults.profileOverrides, ...(parsed.profileOverrides || {}) },
    resumeOverrides:
      parsed.resumeOverrides && typeof parsed.resumeOverrides === 'object'
        ? parsed.resumeOverrides
        : {},
    experience: Array.isArray(parsed.experience) ? parsed.experience : defaults.experience,
    projects: Array.isArray(parsed.projects) ? parsed.projects : defaults.projects,
    updatedAt: parsed.updatedAt || null,
  };
}

export async function saveConfig(nextConfig) {
  const { branch, configPath } = getGithubConfig();
  const existing = await getFileMeta(configPath);
  const payload = {
    profileOverrides: nextConfig.profileOverrides,
    resumeOverrides:
      nextConfig.resumeOverrides && typeof nextConfig.resumeOverrides === 'object'
        ? nextConfig.resumeOverrides
        : {},
    experience: nextConfig.experience,
    projects: nextConfig.projects,
    updatedAt: new Date().toISOString(),
  };

  const body = {
    message: 'chore: update portfolio data [skip ci]',
    content: Buffer.from(JSON.stringify(payload, null, 2) + '\n', 'utf8').toString('base64'),
    branch,
  };
  if (existing?.sha) body.sha = existing.sha;

  const res = await fetch(githubApiUrl(configPath), {
    method: 'PUT',
    headers: { ...githubHeaders({ requireToken: true }), 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`Failed saving config.json (${res.status}): ${text.slice(0, 180)}`);
  }
  return payload;
}

export async function uploadMediaFile(buffer, rawFilename, ext) {
  const { branch, mediaDir } = getGithubConfig();
  const id = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}`;
  const filename = sanitizeFilename(rawFilename, ext);
  const repoPath = `${mediaDir}/${id}-${filename}`;

  const res = await fetch(githubApiUrl(repoPath), {
    method: 'PUT',
    headers: { ...githubHeaders({ requireToken: true }), 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message: `chore: upload media ${filename} [skip ci]`,
      content: buffer.toString('base64'),
      branch,
    }),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`Media upload failed (${res.status}): ${text.slice(0, 180)}`);
  }
  const data = await res.json();
  return { path: repoPath, sha: data?.content?.sha || null, filename, size: buffer.length };
}

export async function deleteMediaFile(repoPath, knownSha = null) {
  const { branch } = getGithubConfig();
  if (!repoPath || !isSafeMediaPath(repoPath)) return;
  let sha = knownSha;
  if (!sha) {
    const meta = await getFileMeta(repoPath);
    if (!meta?.sha) return;
    sha = meta.sha;
  }
  await fetch(githubApiUrl(repoPath), {
    method: 'DELETE',
    headers: { ...githubHeaders({ requireToken: true }), 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message: 'chore: delete unused media [skip ci]',
      sha,
      branch,
    }),
  }).catch(() => {});
}

export async function streamMediaFromStore(req, res, repoPath) {
  if (!isSafeMediaPath(repoPath)) {
    res.status(404).json({ error: 'Media not found.' });
    return;
  }
  const { branch } = getGithubConfig();
  const upstream = await fetch(`${githubApiUrl(repoPath)}?ref=${encodeURIComponent(branch)}`, {
    headers: githubHeaders({ accept: 'application/vnd.github.raw+json' }),
    cache: 'no-store',
  });
  if (!upstream.ok) {
    res.status(404).json({ error: 'Media not found in repo.' });
    return;
  }

  const buffer = Buffer.from(await upstream.arrayBuffer());
  const detected = detectMediaFormat(buffer);
  const contentType = detected?.mime || 'application/octet-stream';
  const total = buffer.length;

  res.setHeader('Content-Type', contentType);
  res.setHeader('Cache-Control', 'public, max-age=3600');

  if (detected?.kind === 'video') {
    res.setHeader('Accept-Ranges', 'bytes');
    const rangeHeader = req.headers?.range;
    if (rangeHeader) {
      const match = /^bytes=(\d*)-(\d*)$/.exec(String(rangeHeader).trim());
      if (!match) {
        res.setHeader('Content-Range', `bytes */${total}`);
        res.status(416).end();
        return;
      }
      const start = match[1] ? parseInt(match[1], 10) : 0;
      const end = match[2] ? Math.min(parseInt(match[2], 10), total - 1) : total - 1;
      if (Number.isNaN(start) || Number.isNaN(end) || start > end || start >= total) {
        res.setHeader('Content-Range', `bytes */${total}`);
        res.status(416).end();
        return;
      }
      const chunk = buffer.subarray(start, end + 1);
      res.setHeader('Content-Range', `bytes ${start}-${end}/${total}`);
      res.setHeader('Content-Length', String(chunk.length));
      res.status(206).send(chunk);
      return;
    }
  }

  res.setHeader('Content-Length', String(total));
  res.status(200).send(buffer);
}

export async function readJsonBody(req) {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) return req.body;
  if (typeof req.body === 'string') return req.body ? JSON.parse(req.body) : {};
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        resolve(raw ? JSON.parse(raw) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

export async function readBinaryBody(req, maxBytes = MAX_MEDIA_BYTES) {
  if (Buffer.isBuffer(req.body)) {
    if (req.body.length > maxBytes) {
      const err = new Error('File exceeds 4 MB limit.');
      err.statusCode = 413;
      throw err;
    }
    return req.body;
  }
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    let aborted = false;
    req.on('data', (chunk) => {
      if (aborted) return;
      total += chunk.length;
      if (total > maxBytes) {
        aborted = true;
        const err = new Error('File exceeds 4 MB limit.');
        err.statusCode = 413;
        reject(err);
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => !aborted && resolve(Buffer.concat(chunks)));
    req.on('error', (err) => !aborted && reject(err));
  });
}

function stripShas(project) {
  const { imageSha, videoSha, ...rest } = project;
  return rest;
}

export function toPublicConfig(config) {
  return {
    profileOverrides: config.profileOverrides,
    resumeOverrides: config.resumeOverrides || {},
    experience: (config.experience || []).filter((e) => e.visible !== false),
    projects: (config.projects || []).filter((p) => p.visible !== false).map(stripShas),
    updatedAt: config.updatedAt || null,
  };
}

export function toAdminConfig(config) {
  return {
    profileOverrides: config.profileOverrides,
    resumeOverrides: config.resumeOverrides || {},
    experience: config.experience || [],
    projects: (config.projects || []).map(stripShas),
    storageConfigured: isStorageConfigured(),
    updatedAt: config.updatedAt || null,
  };
}
