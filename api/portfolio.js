import {
  getConfig,
  streamMediaFromStore,
  toPublicConfig,
} from './_lib/githubStore.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  try {
    if (req.query?.media === '1' && req.query?.path) {
      await streamMediaFromStore(req, res, String(req.query.path));
      return;
    }

    res.setHeader('Cache-Control', 'no-store, max-age=0');
    const config = await getConfig();
    return res.status(200).json(toPublicConfig(config));
  } catch (err) {
    console.error('GET /api/portfolio error:', err);
    return res.status(500).json({ error: 'Failed to load portfolio data.' });
  }
}
