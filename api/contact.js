const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function readJsonBody(req) {
  if (req.body && typeof req.body === 'object') {
    return req.body;
  }
  if (typeof req.body === 'string') {
    return req.body ? JSON.parse(req.body) : {};
  }
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', (chunk) => chunks.push(chunk));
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

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ success: false, message: 'Method not allowed.' });
  }

  const accessKey = (process.env.WEB3FORMS_ACCESS_KEY || '').trim();
  if (!accessKey) {
    return res.status(503).json({
      success: false,
      message: 'Contact service is not configured yet. Please email directly.',
    });
  }

  try {
    const body = await readJsonBody(req);
    if (body.botcheck) {
      return res.status(200).json({ success: true });
    }

    const name = String(body.name || '').trim().slice(0, 120);
    const email = String(body.email || '').trim().slice(0, 160);
    const message = String(body.message || '').trim().slice(0, 4000);

    if (!name || !email || !message) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and message are required.',
      });
    }
    if (!EMAIL_REGEX.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid email address.',
      });
    }

    const response = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        access_key: accessKey,
        subject: `Portfolio Inquiry from ${name}`,
        from_name: 'Shivpujan Portfolio',
        name,
        email,
        message,
      }),
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.success) {
      return res.status(response.status >= 400 ? response.status : 502).json({
        success: false,
        message: data.message || 'Could not send message. Please try again.',
      });
    }

    return res.status(200).json({ success: true });
  } catch (err) {
    console.error('POST /api/contact error:', err);
    return res.status(500).json({
      success: false,
      message: 'Server error while sending message. Please try again.',
    });
  }
}
