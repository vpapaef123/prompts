/**
 * AUEB EMBA alumni networking — double opt-in for a Google Form.
 *
 * Bind this script to the Google Sheet that receives the form responses
 * (Sheet > Extensions > Apps Script). Setup steps are in README.md.
 *
 * Flow:
 *   1. Alumnus submits the form  -> row status PENDING, confirmation email sent.
 *   2. Alumnus clicks the link    -> status CONFIRMED (this is the verified opt-in).
 *   3. Any email carries an unsubscribe link -> status WITHDRAWN.
 *   4. Daily job deletes PENDING rows older than PURGE_AFTER_DAYS (data minimisation).
 *
 * Only rows with status CONFIRMED may be emailed.
 */

// ---------- Configuration ----------
const CONFIG = {
  RESPONSES_SHEET: 'Form Responses 1',  // tab the form writes to
  ROSTER_SHEET: 'Roster',               // optional: your existing alumni list tab
  ROSTER_LINKEDIN_HEADER: 'LinkedIn',   // column in Roster holding profile URLs

  // Form question titles. These must match the form exactly.
  Q_NAME: 'Ονοματεπώνυμο / Full name',
  Q_EMAIL: 'Email',
  Q_LINKEDIN: 'LinkedIn profile URL',
  Q_CONSENT_EMAIL: 'Συναίνεση επικοινωνίας / Contact consent',

  CONSENT_VERSION: 'v1-2026-12',        // bump whenever the consent wording changes
  CONFIRM_WINDOW_DAYS: 7,               // confirmation link validity
  PURGE_AFTER_DAYS: 30,                 // delete never-confirmed entries after this
  SENDER_NAME: 'AUEB EMBA Alumni Network',
};

// Columns this script adds to the responses tab (created if missing).
const COLS = ['Status', 'Token', 'ConsentVersion', 'ConfirmationSentAt',
              'ConfirmedAt', 'WithdrawnAt', 'RosterMatch'];

// ---------- Triggers ----------

/** Installable trigger: From spreadsheet -> On form submit. */
function onFormSubmit(e) {
  const sheet = e.range.getSheet();
  const row = e.range.getRow();
  const h = headers_(sheet);

  const email = String(val_(sheet, row, h, CONFIG.Q_EMAIL)).trim().toLowerCase();
  const name = String(val_(sheet, row, h, CONFIG.Q_NAME)).trim();
  const consent = String(val_(sheet, row, h, CONFIG.Q_CONSENT_EMAIL));

  // The required consent box must actually be ticked.
  if (!consent) { set_(sheet, row, h, 'Status', 'NO_CONSENT'); return; }
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { set_(sheet, row, h, 'Status', 'INVALID_EMAIL'); return; }

  // A confirmed or pending entry for this email already exists: don't send again.
  const existing = findByEmail_(sheet, h, email, row);
  if (existing && ['CONFIRMED', 'PENDING'].includes(existing.status)) {
    set_(sheet, row, h, 'Status', 'DUPLICATE');
    return;
  }

  if (MailApp.getRemainingDailyQuota() < 1) {
    set_(sheet, row, h, 'Status', 'QUOTA_WAIT'); // resendQueued() picks these up
    return;
  }

  const token = Utilities.getUuid();
  set_(sheet, row, h, 'Token', token);
  set_(sheet, row, h, 'ConsentVersion', CONFIG.CONSENT_VERSION);
  set_(sheet, row, h, 'RosterMatch', rosterMatch_(val_(sheet, row, h, CONFIG.Q_LINKEDIN)));
  sendConfirmation_(email, name, token);
  set_(sheet, row, h, 'ConfirmationSentAt', new Date());
  set_(sheet, row, h, 'Status', 'PENDING');
}

/** Web app endpoint: ?a=confirm&t=TOKEN or ?a=unsubscribe&t=TOKEN */
function doGet(e) {
  const action = (e.parameter.a || '').toLowerCase();
  const token = e.parameter.t || '';
  if (!/^[0-9a-f-]{36}$/i.test(token)) return page_('Μη έγκυρος σύνδεσμος / Invalid link.');

  const sheet = SpreadsheetApp.getActive().getSheetByName(CONFIG.RESPONSES_SHEET);
  const h = headers_(sheet);
  const row = findRowByToken_(sheet, h, token);
  if (!row) return page_('Ο σύνδεσμος έχει λήξει ή δεν υπάρχει. / This link has expired or does not exist.');

  const status = val_(sheet, row, h, 'Status');

  if (action === 'unsubscribe') {
    set_(sheet, row, h, 'Status', 'WITHDRAWN');
    set_(sheet, row, h, 'WithdrawnAt', new Date());
    return page_('Η συναίνεσή σας ανακλήθηκε. Δεν θα λάβετε άλλα μηνύματα. / ' +
                 'Your consent has been withdrawn. You will not be contacted again.');
  }

  if (action === 'confirm') {
    if (status === 'CONFIRMED') return page_('Έχετε ήδη επιβεβαιώσει. Ευχαριστούμε! / Already confirmed. Thank you!');
    if (status !== 'PENDING') return page_('Ο σύνδεσμος δεν είναι πλέον ενεργός. / This link is no longer active.');
    const sentAt = new Date(val_(sheet, row, h, 'ConfirmationSentAt'));
    if (Date.now() - sentAt.getTime() > CONFIG.CONFIRM_WINDOW_DAYS * 864e5) {
      return page_('Ο σύνδεσμος έληξε. Συμπληρώστε ξανά τη φόρμα. / Link expired. Please submit the form again.');
    }
    set_(sheet, row, h, 'Status', 'CONFIRMED');
    set_(sheet, row, h, 'ConfirmedAt', new Date());
    return page_('Ευχαριστούμε! Η εγγραφή σας επιβεβαιώθηκε. / Thank you! Your opt-in is confirmed.');
  }

  return page_('Μη έγκυρος σύνδεσμος / Invalid link.');
}

/** Time-driven trigger (daily): send queued confirmations, then purge stale PENDING rows. */
function dailyMaintenance() {
  resendQueued();
  purgeUnconfirmed();
}

/** Sends confirmations that were held back by the daily mail quota. */
function resendQueued() {
  const sheet = SpreadsheetApp.getActive().getSheetByName(CONFIG.RESPONSES_SHEET);
  const h = headers_(sheet);
  for (let r = 2; r <= sheet.getLastRow(); r++) {
    if (val_(sheet, r, h, 'Status') !== 'QUOTA_WAIT') continue;
    if (MailApp.getRemainingDailyQuota() < 1) return;
    const token = Utilities.getUuid();
    set_(sheet, r, h, 'Token', token);
    set_(sheet, r, h, 'ConsentVersion', CONFIG.CONSENT_VERSION);
    set_(sheet, r, h, 'RosterMatch', rosterMatch_(val_(sheet, r, h, CONFIG.Q_LINKEDIN)));
    sendConfirmation_(String(val_(sheet, r, h, CONFIG.Q_EMAIL)).trim().toLowerCase(),
                      String(val_(sheet, r, h, CONFIG.Q_NAME)), token);
    set_(sheet, r, h, 'ConfirmationSentAt', new Date());
    set_(sheet, r, h, 'Status', 'PENDING');
  }
}

/** Deletes rows that never confirmed (GDPR data minimisation). Bottom-up so row indexes stay valid. */
function purgeUnconfirmed() {
  const sheet = SpreadsheetApp.getActive().getSheetByName(CONFIG.RESPONSES_SHEET);
  const h = headers_(sheet);
  const cutoff = Date.now() - CONFIG.PURGE_AFTER_DAYS * 864e5;
  for (let r = sheet.getLastRow(); r >= 2; r--) {
    const status = val_(sheet, r, h, 'Status');
    if (!['PENDING', 'NO_CONSENT', 'INVALID_EMAIL', 'DUPLICATE'].includes(status)) continue;
    const ts = new Date(val_(sheet, r, h, 'ConfirmationSentAt') || sheet.getRange(r, 1).getValue());
    if (ts.getTime() < cutoff) sheet.deleteRow(r);
  }
}

/** Run once from the editor after setup: adds the tracking columns. */
function setup() {
  const sheet = SpreadsheetApp.getActive().getSheetByName(CONFIG.RESPONSES_SHEET);
  if (!sheet) throw new Error('Tab not found: ' + CONFIG.RESPONSES_SHEET);
  headers_(sheet);
  if (!ScriptApp.getService().getUrl()) {
    Logger.log('Next: Deploy > New deployment > Web app, then run setup() again.');
  } else {
    Logger.log('Web app URL: ' + ScriptApp.getService().getUrl());
  }
}

/**
 * Helper for outreach: every email you send must carry the person's unsubscribe link.
 * Use it in a mail merge: =unsubscribeLink(token).
 */
function unsubscribeLink(token) {
  return ScriptApp.getService().getUrl() + '?a=unsubscribe&t=' + encodeURIComponent(token);
}

// ---------- Internals ----------

function sendConfirmation_(email, name, token) {
  const base = ScriptApp.getService().getUrl();
  if (!base) throw new Error('Deploy the script as a web app first (see README).');
  const confirmUrl = base + '?a=confirm&t=' + token;
  const unsubUrl = base + '?a=unsubscribe&t=' + token;
  const first = escape_(name.split(' ')[0] || '');

  const html =
    '<p>Γεια σου ' + first + ',</p>' +
    '<p>Λάβαμε την εγγραφή σου στο δίκτυο αποφοίτων Executive MBA ΟΠΑ. ' +
    'Για να ολοκληρωθεί, πάτησε τον παρακάτω σύνδεσμο (ισχύει ' + CONFIG.CONFIRM_WINDOW_DAYS + ' ημέρες):</p>' +
    '<p><a href="' + confirmUrl + '"><b>Επιβεβαιώνω την εγγραφή μου</b></a></p>' +
    '<p>Αν δεν συμπλήρωσες εσύ τη φόρμα, αγνόησε αυτό το μήνυμα· τα στοιχεία διαγράφονται αυτόματα σε ' +
    CONFIG.PURGE_AFTER_DAYS + ' ημέρες.</p><hr>' +
    '<p>Hi ' + first + ', please confirm your opt-in to the AUEB EMBA alumni network: ' +
    '<a href="' + confirmUrl + '">Confirm</a>. If this wasn\'t you, ignore this email.</p>' +
    '<p style="font-size:12px;color:#666"><a href="' + unsubUrl + '">Ανάκληση συναίνεσης / Unsubscribe</a></p>';

  MailApp.sendEmail({
    to: email,
    subject: 'Επιβεβαίωση εγγραφής – Δίκτυο αποφοίτων EMBA ΟΠΑ / Confirm your opt-in',
    htmlBody: html,
    name: CONFIG.SENDER_NAME,
  });
}

function headers_(sheet) {
  let header = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  const missing = COLS.filter(c => !header.includes(c));
  if (missing.length) {
    sheet.getRange(1, header.length + 1, 1, missing.length).setValues([missing]);
    header = header.concat(missing);
  }
  const map = {};
  header.forEach((name, i) => { map[name] = i + 1; });
  return map;
}

function val_(sheet, row, h, col) {
  if (!h[col]) throw new Error('Column not found: "' + col + '". Check CONFIG question titles.');
  return sheet.getRange(row, h[col]).getValue();
}

function set_(sheet, row, h, col, value) {
  sheet.getRange(row, h[col]).setValue(value);
}

function findRowByToken_(sheet, h, token) {
  const tokens = sheet.getRange(2, h['Token'], Math.max(sheet.getLastRow() - 1, 1), 1).getValues();
  const i = tokens.findIndex(r => r[0] === token);
  return i === -1 ? null : i + 2;
}

function findByEmail_(sheet, h, email, excludeRow) {
  const n = sheet.getLastRow() - 1;
  if (n < 1) return null;
  const emails = sheet.getRange(2, h[CONFIG.Q_EMAIL], n, 1).getValues();
  const statuses = sheet.getRange(2, h['Status'], n, 1).getValues();
  for (let i = 0; i < n; i++) {
    if (i + 2 === excludeRow) continue;
    if (String(emails[i][0]).trim().toLowerCase() === email) return { row: i + 2, status: statuses[i][0] };
  }
  return null;
}

/** Confirms the respondent is on your alumni roster (by LinkedIn URL). Returns YES / NO / N/A. */
function rosterMatch_(url) {
  const roster = SpreadsheetApp.getActive().getSheetByName(CONFIG.ROSTER_SHEET);
  if (!roster || !url) return 'N/A';
  const header = roster.getRange(1, 1, 1, roster.getLastColumn()).getValues()[0];
  const col = header.indexOf(CONFIG.ROSTER_LINKEDIN_HEADER) + 1;
  if (!col || roster.getLastRow() < 2) return 'N/A';
  const norm = s => String(s).toLowerCase().replace(/^https?:\/\/(www\.)?/, '').replace(/[?#].*$/, '').replace(/\/+$/, '');
  const target = norm(url);
  const list = roster.getRange(2, col, roster.getLastRow() - 1, 1).getValues();
  return list.some(r => norm(r[0]) === target) ? 'YES' : 'NO';
}

function page_(msg) {
  return HtmlService.createHtmlOutput(
    '<div style="font-family:sans-serif;max-width:520px;margin:60px auto;font-size:17px">' +
    escape_(msg) + '</div>').setTitle('AUEB EMBA Alumni');
}

function escape_(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
