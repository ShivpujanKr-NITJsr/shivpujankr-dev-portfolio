const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function escapeHtml(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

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
    return res
      .status(405)
      .json({ success: false, message: 'Method not allowed.' });
  }

  const apiKey = (process.env.RESEND_API_KEY || '').trim();
  const toEmail = (process.env.CONTACT_TO_EMAIL || '').trim();
  const fromEmail = (
    process.env.CONTACT_FROM_EMAIL || 'Portfolio Contact <onboarding@resend.dev>'
  ).trim();

  if (!apiKey || !toEmail) {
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

    const safeName = escapeHtml(name);
    const safeEmail = escapeHtml(email);
    const safeMessage = escapeHtml(message).replace(/\r?\n/g, '<br />');

    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        reply_to: email,
        subject: `Portfolio Inquiry from ${name}`,
        text: `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`,
        html: `
          <div style="font-family:Inter,Arial,sans-serif;line-height:1.6;color:#0f172a">
            <h2 style="margin:0 0 12px">New Portfolio Message</h2>
            <p style="margin:0 0 6px"><strong>Name:</strong> ${safeName}</p>
            <p style="margin:0 0 16px"><strong>Email:</strong> ${safeEmail}</p>
            <div style="padding:14px 16px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px">
              ${safeMessage}
            </div>
          </div>
        `,
      }),
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      console.error('Resend API error:', response.status, data);
      return res.status(response.status >= 400 ? response.status : 502).json({
        success: false,
        message:
          data.message || 'Could not send message right now. Please try again.',
      });
    }

    return res.status(200).json({ success: true, id: data.id || null });
  } catch (err) {
    console.error('POST /api/contact error:', err);
    return res.status(500).json({
      success: false,
      message: 'Server error while sending message. Please try again.',
    });
  }
}
