const { metric } = require('@vercel/functions');

const ALLOWED_ROLES = new Set(['host', 'guest', 'restaurant', 'creator']);
const ALLOWED_PILOT_AREAS = new Set(['cid', 'eastside', 'other_seattle', 'outside_seattle', 'unsure']);
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function recordSignup(outcome) {
  metric('waitlist.signup', 1, { outcome });
}

function reply(res, status, message) {
  res.status(status).json({ message });
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const appOrigin = process.env.APP_ORIGIN;
  const supabaseUrl = process.env.SUPABASE_URL?.replace(/\/$/, '');
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const acceptingSignups = Boolean(appOrigin && supabaseUrl && serviceRoleKey);
  if (req.method === 'GET') {
    return res.status(200).json({ acceptingSignups });
  }
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    return reply(res, 405, 'Use POST to join the waitlist.');
  }

  const contentLength = Number(req.headers['content-length'] || 0);
  if (contentLength > 4096) return reply(res, 413, 'That request is too large.');

  const origin = req.headers.origin;
  if (origin) {
    try {
      const originHost = new URL(origin).host.toLowerCase();
      const expectedHost = appOrigin
        ? new URL(appOrigin).host.toLowerCase()
        : String(req.headers.host || '').toLowerCase();
      if (!expectedHost || originHost !== expectedHost) return reply(res, 403, 'Request origin is not allowed.');
    } catch {
      return reply(res, 403, 'Request origin is not allowed.');
    }
  }

  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch { return reply(res, 400, 'Enter a valid email and choose how you want to join.'); }
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return reply(res, 400, 'Enter a valid email and choose how you want to join.');
  }

  // Honeypot: return a generic success to automated submissions without storing them.
  if (typeof body.website === 'string' && body.website.trim()) {
    return reply(res, 202, 'Thanks for your interest.');
  }

  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const role = typeof body.role === 'string' ? body.role : '';
  const pilotArea = typeof body.pilot_area === 'string' ? body.pilot_area : '';
  const consent = body.consent === true || body.consent === 'true' || body.consent === 'on';
  if (email.length > 254 || !EMAIL_PATTERN.test(email)) return reply(res, 400, 'Enter a valid email address.');
  if (!ALLOWED_ROLES.has(role)) return reply(res, 400, 'Choose how you want to join.');
  if (pilotArea && !ALLOWED_PILOT_AREAS.has(pilotArea)) return reply(res, 400, 'Choose a listed Seattle-area option.');
  if (!consent) return reply(res, 400, 'Please agree to receive launch updates before joining.');

  if (!acceptingSignups) {
    recordSignup('not_configured');
    return reply(res, 503, 'Signups are not open yet. Your email was not saved. Please check back later.');
  }

  const databaseStartedAt = performance.now();
  try {
    const response = await fetch(`${supabaseUrl}/rest/v1/waitlist_signups`, {
      method: 'POST',
      headers: {
        apikey: serviceRoleKey,
        Authorization: `Bearer ${serviceRoleKey}`,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal',
      },
      body: JSON.stringify({ email, role, pilot_area: pilotArea || null, consented_at: new Date().toISOString(), consent_version: '2026-12-13' }),
    });

    if (response.status === 409) {
      metric('waitlist.database.duration_ms', performance.now() - databaseStartedAt, { outcome: 'duplicate' });
      recordSignup('duplicate');
      return reply(res, 200, 'You’re already on the list.');
    }
    if (!response.ok) {
      metric('waitlist.database.duration_ms', performance.now() - databaseStartedAt, { outcome: 'error' });
      recordSignup('error');
      if (response.status >= 500) console.error('Waitlist database request failed:', response.status);
      return reply(res, 502, 'We could not save your signup just now. Please try again later.');
    }

    metric('waitlist.database.duration_ms', performance.now() - databaseStartedAt, { outcome: 'success' });
    recordSignup('success');
    return reply(res, 201, 'You’re on the list. We’ll be in touch when ClinkTable is ready.');
  } catch {
    metric('waitlist.database.duration_ms', performance.now() - databaseStartedAt, { outcome: 'error' });
    recordSignup('error');
    return reply(res, 502, 'We could not save your signup just now. Please try again later.');
  }
};
