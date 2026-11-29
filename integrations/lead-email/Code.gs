/**
 * voltmindai.co website forms -> email relay.
 *
 * Deployed as a Google Apps Script web app in Tony's Google Workspace account
 * (Execute as: me, Who has access: Anyone). The site's /api/lead function POSTs
 * { key, lead } here, and this emails the lead to the inbox.
 *
 * Setup: run setup() once from the editor. It stores these script properties:
 *   SHARED_KEY  long random string; the same value goes in Vercel as LEAD_RELAY_KEY
 *   NOTIFY_TO   inbox that receives leads (info@voltmindai.co)
 *
 * The deployed URL and the key never go into the repo.
 */

var LABELS = {
  formType: 'Form',
  firstname: 'First name',
  lastname: 'Last name',
  name: 'Name',
  email: 'Email',
  phone: 'Phone',
  company: 'Company',
  industry: 'Industry',
  interest: 'Interested in',
  budget: 'Budget',
  employees: 'Employees',
  score: 'AI readiness score',
  message: 'Message',
  page: 'Page',
  submittedAt: 'Submitted (UTC)'
};

var FORM_NAMES = {
  contact: 'Contact form',
  'lead-magnet': 'AI Readiness Assessment request',
  newsletter: 'Newsletter signup',
  assessment: 'AI roadmap request'
};

function doPost(e) {
  var props = PropertiesService.getScriptProperties();
  var body;
  try {
    body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
  } catch (err) {
    return reply_({ ok: false, error: 'bad json' });
  }

  if (!body.key || body.key !== props.getProperty('SHARED_KEY')) {
    return reply_({ ok: false, error: 'unauthorized' });
  }

  var lead = body.lead || {};
  var email = clean_(lead.email);
  var who = clean_(lead.company) || clean_(lead.name) ||
    [clean_(lead.firstname), clean_(lead.lastname)].join(' ').trim() || email;
  var formName = FORM_NAMES[lead.formType] || clean_(lead.formType) || 'Website form';

  var lines = ['New ' + formName + ' from voltmindai.co', ''];
  Object.keys(LABELS).forEach(function (k) {
    var v = k === 'formType' ? formName : clean_(lead[k], k === 'message');
    if (v) lines.push(LABELS[k] + ': ' + v);
  });
  lines.push('', 'Reply to this email to answer ' + (email || 'the sender') + ' directly.');

  var msg = {
    to: props.getProperty('NOTIFY_TO'),
    subject: 'Website lead: ' + formName + ' from ' + who,
    body: lines.join('\n'),
    name: 'VoltMind Website'
  };
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) msg.replyTo = email;

  MailApp.sendEmail(msg);
  return reply_({ ok: true });
}

function doGet() {
  return reply_({ ok: true, service: 'voltmind-lead-email' });
}

function reply_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function clean_(v, keepNewlines) {
  if (v === undefined || v === null) return '';
  var s = String(v);
  if (!keepNewlines) s = s.replace(/[\r\n]+/g, ' ');
  return s.trim().slice(0, 5000);
}

/**
 * Run once from the editor. Sets NOTIFY_TO, creates SHARED_KEY if missing, and
 * logs the key so it can be pasted into Vercel as LEAD_RELAY_KEY.
 */
function setup() {
  var props = PropertiesService.getScriptProperties();
  props.setProperty('NOTIFY_TO', 'info@voltmindai.co');
  if (!props.getProperty('SHARED_KEY')) {
    props.setProperty('SHARED_KEY', Utilities.getUuid() + Utilities.getUuid().replace(/-/g, ''));
  }
  Logger.log('LEAD_RELAY_KEY for Vercel: ' + props.getProperty('SHARED_KEY'));
}

/** Run once from the editor to confirm email works before wiring the site. */
function testSend() {
  var key = PropertiesService.getScriptProperties().getProperty('SHARED_KEY');
  var fake = {
    postData: { contents: JSON.stringify({
      key: key,
      lead: {
        formType: 'contact',
        firstname: 'Test',
        lastname: 'Visitor',
        email: 'test@example.com',
        company: 'Test Co',
        message: 'Test lead from the Apps Script editor.\nSecond line.',
        submittedAt: new Date().toISOString()
      }
    }) }
  };
  Logger.log(doPost(fake).getContent());
}
