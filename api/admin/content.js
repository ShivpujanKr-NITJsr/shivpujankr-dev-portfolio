import { requireAuth } from '../_lib/auth.js';
import {
  deleteMediaFile,
  getConfig,
  isStorageConfigured,
  readJsonBody,
  sanitizeCompany,
  sanitizeProfileOverrides,
  sanitizeProject,
  sanitizeResumeOverride,
  saveConfig,
  toAdminConfig,
} from '../_lib/githubStore.js';

export default async function handler(req, res) {
  const session = requireAuth(req, res);
  if (!session) return;

  res.setHeader('Cache-Control', 'no-store');

  if (req.method === 'GET') {
    try {
      const config = await getConfig();
      return res.status(200).json(toAdminConfig(config));
    } catch (err) {
      console.error('GET /api/admin/content error:', err);
      return res.status(500).json({ error: 'Failed to load content.' });
    }
  }

  if (!isStorageConfigured()) {
    return res.status(503).json({
      error: 'GitHub storage is not configured. Add GITHUB_TOKEN in Vercel Environment Variables.',
    });
  }

  try {
    const current = await getConfig();

    // POST: add new company or project
    if (req.method === 'POST') {
      const body = await readJsonBody(req);
      const entity = String(body.entity || '').toLowerCase();

      if (entity === 'company') {
        const company = sanitizeCompany(body.item || body);
        const pos = String(body.position || 'top').toLowerCase();
        const nextExp = pos === 'bottom'
          ? [...current.experience, company]
          : [company, ...current.experience];
        const saved = await saveConfig({ ...current, experience: nextExp });
        return res.status(201).json(toAdminConfig(saved));
      }

      if (entity === 'project') {
        const project = sanitizeProject(body.item || body);
        const pos = String(body.position || 'top').toLowerCase();
        const nextProjects = pos === 'bottom'
          ? [...current.projects, project]
          : [project, ...current.projects];
        const saved = await saveConfig({ ...current, projects: nextProjects });
        return res.status(201).json(toAdminConfig(saved));
      }

      return res.status(400).json({ error: 'Invalid entity. Use "company" or "project".' });
    }

    // PUT: update profile, company, or project
    if (req.method === 'PUT') {
      const body = await readJsonBody(req);
      const entity = String(body.entity || '').toLowerCase();

      if (entity === 'profile') {
        const nextProfile = sanitizeProfileOverrides(body.item || body, current.profileOverrides);
        const saved = await saveConfig({ ...current, profileOverrides: nextProfile });
        return res.status(200).json(toAdminConfig(saved));
      }

      if (entity === 'resume') {
        const item = body.item || body;
        const { trackId, override } = sanitizeResumeOverride(item.trackId, item);
        const nextOverrides = {
          ...(current.resumeOverrides || {}),
          [trackId]: override,
        };
        const saved = await saveConfig({ ...current, resumeOverrides: nextOverrides });
        return res.status(200).json(toAdminConfig(saved));
      }

      if (entity === 'company') {
        const item = body.item || body;
        const id = String(item.id || '').trim();
        const idx = current.experience.findIndex((e) => e.id === id);
        if (idx === -1) return res.status(404).json({ error: 'Company not found.' });
        const nextExp = [...current.experience];
        nextExp[idx] = sanitizeCompany(item, current.experience[idx]);
        const saved = await saveConfig({ ...current, experience: nextExp });
        return res.status(200).json(toAdminConfig(saved));
      }

      if (entity === 'project') {
        const item = body.item || body;
        const id = String(item.id || '').trim();
        const idx = current.projects.findIndex((p) => p.id === id);
        if (idx === -1) return res.status(404).json({ error: 'Project not found.' });
        const existing = current.projects[idx];
        const updated = sanitizeProject(item, existing);
        const nextProjects = [...current.projects];
        nextProjects[idx] = updated;
        const saved = await saveConfig({ ...current, projects: nextProjects });

        if (
          existing.imagePath &&
          existing.imagePath !== updated.imagePath &&
          !nextProjects.some((p) => p.imagePath === existing.imagePath)
        ) {
          await deleteMediaFile(existing.imagePath, existing.imageSha);
        }
        if (
          existing.videoPath &&
          existing.videoPath !== updated.videoPath &&
          !nextProjects.some((p) => p.videoPath === existing.videoPath)
        ) {
          await deleteMediaFile(existing.videoPath, existing.videoSha);
        }
        return res.status(200).json(toAdminConfig(saved));
      }

      return res.status(400).json({ error: 'Invalid entity.' });
    }

    // PATCH: reorder companies or projects
    if (req.method === 'PATCH') {
      const body = await readJsonBody(req);
      const entity = String(body.entity || '').toLowerCase();
      const orderedIds = Array.isArray(body.orderedIds) ? body.orderedIds : [];
      if (!orderedIds.length) {
        return res.status(400).json({ error: 'orderedIds array is required.' });
      }

      const reorder = (list) => {
        const byId = new Map(list.map((i) => [i.id, i]));
        const out = [];
        const seen = new Set();
        for (const rawId of orderedIds) {
          const id = String(rawId || '').trim();
          if (id && byId.has(id) && !seen.has(id)) {
            out.push(byId.get(id));
            seen.add(id);
          }
        }
        for (const item of list) {
          if (!seen.has(item.id)) out.push(item);
        }
        return out;
      };

      if (entity === 'company') {
        const saved = await saveConfig({
          ...current,
          experience: reorder(current.experience),
        });
        return res.status(200).json(toAdminConfig(saved));
      }
      if (entity === 'project') {
        const saved = await saveConfig({
          ...current,
          projects: reorder(current.projects),
        });
        return res.status(200).json(toAdminConfig(saved));
      }
      return res.status(400).json({ error: 'Invalid entity.' });
    }

    // DELETE: remove company or project
    if (req.method === 'DELETE') {
      const entity = String(req.query?.entity || '').toLowerCase();
      const id = String(req.query?.id || '').trim();
      if (!id) return res.status(400).json({ error: 'Item ID is required.' });

      if (entity === 'company') {
        const exists = current.experience.some((e) => e.id === id);
        if (!exists) return res.status(404).json({ error: 'Company not found.' });
        const saved = await saveConfig({
          ...current,
          experience: current.experience.filter((e) => e.id !== id),
        });
        return res.status(200).json(toAdminConfig(saved));
      }

      if (entity === 'project') {
        const target = current.projects.find((p) => p.id === id);
        if (!target) return res.status(404).json({ error: 'Project not found.' });
        const nextProjects = current.projects.filter((p) => p.id !== id);
        const saved = await saveConfig({ ...current, projects: nextProjects });
        if (target.imagePath && !nextProjects.some((p) => p.imagePath === target.imagePath)) {
          await deleteMediaFile(target.imagePath, target.imageSha);
        }
        if (target.videoPath && !nextProjects.some((p) => p.videoPath === target.videoPath)) {
          await deleteMediaFile(target.videoPath, target.videoSha);
        }
        return res.status(200).json(toAdminConfig(saved));
      }

      return res.status(400).json({ error: 'Invalid entity.' });
    }

    res.setHeader('Allow', 'GET, POST, PUT, PATCH, DELETE');
    return res.status(405).json({ error: 'Method not allowed.' });
  } catch (err) {
    console.error('/api/admin/content error:', err);
    const isClient =
      err.message?.includes('required') || err.message?.includes('Invalid');
    return res.status(isClient ? 400 : 500).json({
      error: err.message || 'Server error while updating portfolio data.',
    });
  }
}
