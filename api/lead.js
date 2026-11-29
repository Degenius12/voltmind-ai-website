/**
 * VoltMind AI — Lead intake endpoint
 *
 * Receives every form on the site (contact, lead magnet, newsletter) and
 * delivers it to whichever destinations are configured via env vars:
 *
 *   APPS_SCRIPT_LEAD_URL + APPS_SCRIPT_LEAD_SECRET
 *                                     -> Google Apps Script: log to a Sheet + email
 *                                        (script: docs/integrations/apps-script-lead-intake.gs)
 *   ARC_INTAKE_URL + ARC_INTAKE_KEY   -> POST the lead into VoltMind Arc
 *   RESEND_API_KEY + LEAD_NOTIFY_TO   -> email notification via Resend
 *                     LEAD_NOTIFY_FROM (must be a Resend-verified sender)
 *
 * At least one destination must be configured. If none is, this returns 503
 * and the visitor is told to email us directly — we never claim a lead was
 * received when it was not. That failure mode is what this endpoint exists
 * to eliminate.
 */

// Shown to visitors when we cannot accept their submission, so they always
// have a way to reach us. Keep in sync with the address displayed on the site.
const FALLBACK_EMAIL = 'info@voltmindai.co';
const FALLBACK_PHONE = '(615) 549-7229';
const FALLBACK_MSG = `Please email ${FALLBACK_EMAIL} or call ${FALLBACK_PHONE}.`;

const FORM_TYPES = {
  contact: ['firstname', 'lastname', 'email', 'phone', 'company', 'industry', 'interest', 'budget', 'message'],
  'lead-magnet': ['name', 'email', 'company', 'employees'],
  newsletter: ['name', 'email'],
};

const MAX_FIELD_LENGTH = 5000;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function clean(value) {
  return typeof value === 'string' ? value.trim().slice(0, MAX_FIELD_LENGTH) : '';
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));
}

async function forwardToArc(lead) {
  const res = await fetch(process.env.ARC_INTAKE_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${process.env.ARC_INTAKE_KEY}`,
    },
    body: JSON.stringify({ source: 'voltmindai.co', ...lead }),
  });
  if (!res.ok) {
    throw new Error(`Arc intake responded ${res.status}: ${(await res.text()).slice(0, 200)}`);
  }
}

// Google Apps Script web app: logs the lead to a Google Sheet and emails it.
// Apps Script can't read request headers, so the shared secret travels in the
// body. It always answers HTTP 200 (even on errors), so success is judged by
// the JSON it returns, not the status code.
async function forwardToAppsScript(lead) {
  const res = await fetch(process.env.APPS_SCRIPT_LEAD_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ secret: process.env.APPS_SCRIPT_LEAD_SECRET, source: 'voltmindai.co', lead }),
    redirect: 'follow',
  });
  const text = await res.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error(`Apps Script returned non-JSON (${res.status}): ${text.slice(0, 200)}`);
  }
  if (!data.ok) {
    throw new Error(`Apps Script rejected the lead: ${data.error || 'unknown error'}`);
  }
}

async function notifyByEmail(lead) {
  const rows = Object.entries(lead)
    .filter(([, v]) => v !== '' && v != null)
    .map(([k, v]) => `<tr>
        <td style="padding:6px 12px;color:#64748B;font:600 13px Inter,sans-serif;vertical-align:top">${escapeHtml(k)}</td>
        <td style="padding:6px 12px;color:#0F172A;font:400 14px Inter,sans-serif">${escapeHtml(v)}</td>
      </tr>`)
    .join('');

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
    },
    body: JSON.stringify({
      from: process.env.LEAD_NOTIFY_FROM || 'VoltMind Website <onboarding@resend.dev>',
      to: process.env.LEAD_NOTIFY_TO.split(',').map((s) => s.trim()),
      reply_to: EMAIL_RE.test(lead.email) ? lead.email : undefined,
      subject: `New ${lead.formType} lead — ${lead.company || lead.name || lead.email}`,
      html: `<div style="background:#F8FAFC;padding:24px">
          <h2 style="color:#0F172A;font:700 18px Inter,sans-serif;margin:0 0 4px">New ${escapeHtml(lead.formType)} submission</h2>
          <p style="color:#64748B;font:400 13px Inter,sans-serif;margin:0 0 16px">voltmindai.co</p>
          <table style="border-collapse:collapse;background:#fff;border-radius:8px;width:100%">${rows}</table>
        </div>`,
    }),
  });
  if (!res.ok) {
    throw new Error(`Resend responded ${res.status}: ${(await res.text()).slice(0, 200)}`);
  }
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ success: false, error: 'Method not allowed' });
  }

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};

  // Honeypot — real users never fill this hidden field. Bots do.
  // Return 200 so the bot believes it succeeded and does not retry.
  if (clean(body.website)) {
    return res.status(200).json({ success: true });
  }

  const formType = clean(body.formType);
  if (!FORM_TYPES[formType]) {
    return res.status(400).json({ success: false, error: 'Unknown form type' });
  }

  const email = clean(body.email);
  if (!EMAIL_RE.test(email)) {
    return res.status(400).json({ success: false, error: 'A valid email address is required.' });
  }

  if (body.privacy !== true) {
    return res.status(400).json({ success: false, error: 'Consent is required to submit this form.' });
  }

  const lead = { formType, submittedAt: new Date().toISOString() };
  for (const field of FORM_TYPES[formType]) {
    lead[field] = clean(body[field]);
  }

  const destinations = [];
  if (process.env.APPS_SCRIPT_LEAD_URL && process.env.APPS_SCRIPT_LEAD_SECRET) {
    destinations.push({ name: 'apps-script', run: () => forwardToAppsScript(lead) });
  }
  if (process.env.ARC_INTAKE_URL && process.env.ARC_INTAKE_KEY) {
    destinations.push({ name: 'arc', run: () => forwardToArc(lead) });
  }
  if (process.env.RESEND_API_KEY && process.env.LEAD_NOTIFY_TO) {
    destinations.push({ name: 'email', run: () => notifyByEmail(lead) });
  }

  if (destinations.length === 0) {
    console.error('[lead] No destination configured — set APPS_SCRIPT_LEAD_URL/APPS_SCRIPT_LEAD_SECRET, ARC_INTAKE_URL/ARC_INTAKE_KEY or RESEND_API_KEY/LEAD_NOTIFY_TO');
    return res.status(503).json({
      success: false,
      error: `Our form is temporarily unavailable. ${FALLBACK_MSG}`,
    });
  }

  const results = await Promise.allSettled(destinations.map((d) => d.run()));
  const delivered = results.filter((r) => r.status === 'fulfilled').length;

  results.forEach((r, i) => {
    if (r.status === 'rejected') {
      console.error(`[lead] destination "${destinations[i].name}" failed:`, r.reason?.message || r.reason);
    }
  });

  // Success requires at least one destination to have actually accepted the lead.
  if (delivered === 0) {
    return res.status(502).json({
      success: false,
      error: `We could not submit your message. ${FALLBACK_MSG}`,
    });
  }

  return res.status(200).json({ success: true });
}
