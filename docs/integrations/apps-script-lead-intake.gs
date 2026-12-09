/**
 * VoltMind AI — Website lead intake (Google Apps Script)
 *
 * Receives leads from https://www.voltmindai.co/api/lead, appends each one to
 * the "Leads" tab of the Google Sheet this script is bound to, and emails
 * NOTIFY_TO. The Sheet is the permanent record: if the email fails, the lead
 * is still saved and the request still succeeds.
 *
 * SETUP
 *  1. Create a Google Sheet named "VoltMind Website Leads".
 *  2. Extensions → Apps Script. Replace Code.gs with this file. Save.
 *  3. Project Settings (gear) → Script Properties → Add property:
 *       LEAD_SECRET = <the secret Claude generated for you>
 *  4. Run `testSetup` once from the editor and approve the permissions.
 *     A test row appears in the Sheet and a test email is sent.
 *  5. Deploy → New deployment → type "Web app":
 *       Execute as: Me      Who has access: Anyone
 *     Copy the Web app URL (ends in /exec) and give it to Claude.
 *  After editing this script later: Deploy → Manage deployments → Edit →
 *  Version: New version (keeps the same URL).
 */

const NOTIFY_TO = 'info@voltmindai.co';
const SHEET_NAME = 'Leads';
const COLUMNS = [
  'submittedAt', 'formType', 'name', 'firstname', 'lastname', 'email', 'phone',
  'company', 'industry', 'interest', 'budget', 'employees', 'message', 'emailStatus',
];

function doPost(e) {
  try {
    const data = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    const secret = PropertiesService.getScriptProperties().getProperty('LEAD_SECRET');
    if (!secret || data.secret !== secret) {
      return json_({ ok: false, error: 'unauthorized' });
    }
    const lead = data.lead || {};
    if (!lead.email) return json_({ ok: false, error: 'missing email' });

    // Email first so its status can be recorded, but never let it block the save.
    let emailStatus = 'sent';
    try {
      sendNotification_(lead);
    } catch (mailErr) {
      emailStatus = 'FAILED: ' + String(mailErr).slice(0, 200);
    }

    saveLead_(lead, emailStatus);
    return json_({ ok: true, emailStatus: emailStatus });
  } catch (err) {
    return json_({ ok: false, error: String(err).slice(0, 300) });
  }
}

function saveLead_(lead, emailStatus) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sheet = ss.getSheetByName(SHEET_NAME);
    if (!sheet) {
      sheet = ss.insertSheet(SHEET_NAME);
      sheet.appendRow(COLUMNS);
      sheet.setFrozenRows(1);
      sheet.getRange(1, 1, 1, COLUMNS.length).setFontWeight('bold');
    }
    const row = COLUMNS.map(function (col) {
      const v = col === 'emailStatus' ? emailStatus : lead[col];
      return safeCell_(v == null ? '' : String(v));
    });
    sheet.appendRow(row);
  } finally {
    lock.releaseLock();
  }
}

function sendNotification_(lead) {
  const who = lead.company || lead.name ||
    [lead.firstname, lead.lastname].filter(String).join(' ') || lead.email;
  const rows = COLUMNS.filter(function (c) { return c !== 'emailStatus' && lead[c]; })
    .map(function (c) {
      return '<tr><td style="padding:6px 12px;color:#64748B;font:600 13px Inter,Arial,sans-serif;vertical-align:top">' +
        esc_(c) + '</td><td style="padding:6px 12px;color:#0F172A;font:400 14px Inter,Arial,sans-serif">' +
        esc_(lead[c]).replace(/\n/g, '<br>') + '</td></tr>';
    }).join('');
  const sheetUrl = SpreadsheetApp.getActiveSpreadsheet().getUrl();
  const options = {
    to: NOTIFY_TO,
    subject: 'New ' + (lead.formType || 'website') + ' lead — ' + who,
    htmlBody: '<div style="background:#F8FAFC;padding:24px">' +
      '<h2 style="color:#0F172A;font:700 18px Inter,Arial,sans-serif;margin:0 0 4px">New ' +
      esc_(lead.formType || 'website') + ' submission</h2>' +
      '<p style="color:#64748B;font:400 13px Inter,Arial,sans-serif;margin:0 0 16px">voltmindai.co · ' +
      '<a href="' + sheetUrl + '" style="color:#2563EB">Open lead sheet</a></p>' +
      '<table style="border-collapse:collapse;background:#fff;width:100%">' + rows + '</table></div>',
    name: 'VoltMind Website',
  };
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lead.email || '')) options.replyTo = lead.email;
  MailApp.sendEmail(options);
}

// Stops a submitted value like "=HYPERLINK(...)" from running as a formula.
function safeCell_(v) {
  return /^[=+\-@]/.test(v) ? "'" + v : v;
}

function esc_(s) {
  return String(s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

// Run once from the editor to authorize and verify the Sheet + email work.
function testSetup() {
  const lead = {
    submittedAt: new Date().toISOString(), formType: 'test', name: 'Setup Test',
    email: NOTIFY_TO, message: 'If you see this row and email, lead intake works. Delete this row.',
  };
  let status = 'sent';
  try { sendNotification_(lead); } catch (e) { status = 'FAILED: ' + e; }
  saveLead_(lead, status);
  Logger.log('Test lead saved. Email: ' + status);
}
