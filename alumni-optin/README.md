# AUEB EMBA Alumni Opt-in Kit (double opt-in)

Goal: build an email list of AUEB Executive MBA alumni who have **verifiably consented** to be
contacted for alumni networking. No scraping, no bought data.

## How verification works

```
LinkedIn message / alumni newsletter
        │  link
        ▼
Google Form (unbundled consent box)  ──►  Sheet row: PENDING + random token
        │                                          │
        │                       confirmation email with unique link
        ▼                                          ▼
Alumnus clicks link  ──────────────────────►  CONFIRMED + timestamp   ← the only rows you may email
Any email's unsubscribe link  ─────────────►  WITHDRAWN + timestamp   ← keep as a suppression list
Never confirmed after 30 days  ────────────►  row deleted automatically
```

Proof you can show on request (GDPR Art. 7(1)): consent wording version, time of submission,
time of confirmation from the person's own inbox, and the token tying them together.
`RosterMatch = YES` also confirms the respondent appears in your existing alumni Sheet.

---

## 1. Build the form (15 min)

Google Forms → new form → title: **Δίκτυο Αποφοίτων Executive MBA ΟΠΑ / AUEB EMBA Alumni Network**.
Settings: do **not** turn on "Collect email addresses"; the script uses the Email question.

The question titles must match the script exactly:

| # | Question title (exact) | Type | Required |
|---|---|---|---|
| 1 | `Ονοματεπώνυμο / Full name` | Short answer | Yes |
| 2 | `Email` | Short answer (validation: Text → Email) | Yes |
| 3 | `LinkedIn profile URL` | Short answer | No |
| 4 | `Έτος αποφοίτησης / Graduation year` | Short answer | No |
| 5 | `Συναίνεση επικοινωνίας / Contact consent` | Checkboxes, one option (text below) | Yes |
| 6 | `Κατάλογος αποφοίτων / Alumni directory` | Checkboxes, one option (text below) | **No** |

**Option text for Q5 (required):**
> Συμφωνώ να λαμβάνω email για δραστηριότητες δικτύωσης των αποφοίτων Executive MBA ΟΠΑ (εκδηλώσεις, γνωριμίες, νέα αποφοίτων). Μπορώ να ανακαλέσω τη συναίνεσή μου ανά πάσα στιγμή. / I agree to receive emails about AUEB EMBA alumni networking (events, introductions, alumni news). I can withdraw at any time.

**Option text for Q6 (optional, kept separate on purpose):**
> Συμφωνώ το όνομα, η εταιρεία και ο ρόλος μου να εμφανίζονται σε κατάλογο ορατό μόνο σε αποφοίτους που έχουν επίσης εγγραφεί. / I agree that my name, company and role appear in a directory visible only to other opted-in alumni.

Q5 and Q6 stay separate because consent has to be specific. Bundling them would make both invalid.

**Form description (privacy notice, Art. 13). Fill in the brackets:**
> **Υπεύθυνος επεξεργασίας / Controller:** [Ονοματεπώνυμο], [email επικοινωνίας].
> **Σκοπός / Purpose:** επικοινωνία για δικτύωση αποφοίτων EMBA ΟΠΑ. Καμία εμπορική χρήση, καμία διάθεση σε τρίτους. / alumni networking only; no commercial use; never shared with third parties.
> **Νομική βάση / Legal basis:** συναίνεση, άρθ. 6(1)(α) ΓΚΠΔ / consent, GDPR Art. 6(1)(a).
> **Διατήρηση / Retention:** μέχρι την ανάκληση· ανεπιβεβαίωτες εγγραφές διαγράφονται σε 30 ημέρες. / until you withdraw; unconfirmed entries deleted after 30 days.
> **Δικαιώματα / Rights:** πρόσβαση, διόρθωση, διαγραφή, ανάκληση μέσω του συνδέσμου σε κάθε email ή στο [email]. Καταγγελία στην Αρχή Προστασίας Δεδομένων (www.dpa.gr). / access, rectification, erasure, withdrawal via the link in every email or at [email]; complaints to the Hellenic DPA.

Responses → **Link to Sheets**. Use your existing alumni Sheet if you want roster matching. The form adds a
tab named `Form Responses 1`. Rename your existing list tab to `Roster` and make sure its LinkedIn column header reads `LinkedIn`.

## 2. Install the script (10 min)

1. In the Sheet: **Extensions → Apps Script**. Delete the default code and paste in `Code.gs`. Save.
2. **Deploy → New deployment → Web app**. Execute as: **Me**. Who has access: **Anyone**. Deploy and authorise.
3. Select `setup` in the function dropdown and **Run**. It adds the tracking columns and logs the web app URL.
4. **Triggers** (clock icon) → Add trigger:
   - `onFormSubmit` · From spreadsheet · On form submit
   - `dailyMaintenance` · Time-driven · Day timer
5. **Test:** submit the form with your own email, click the confirmation link and check that the row shows `CONFIRMED`.
   Then click the unsubscribe link and check `WITHDRAWN`. Delete the test row.

If you change the consent wording later, bump `CONSENT_VERSION` in the script. Earlier consents stay tied to the wording people actually agreed to.

**Quota:** a free Gmail account can send about **100 emails a day** through Apps Script (Workspace: about 1,500). Confirmations over the limit
are marked `QUOTA_WAIT` and sent automatically the next day.

## 3. Outreach copy

### a) Message to the alumni association / program office (best channel)
> Θέμα: Αίτημα προώθησης – πρόσκληση εγγραφής στο δίκτυο αποφοίτων EMBA
>
> Καλησπέρα σας,
> Είμαι απόφοιτος/η του Executive MBA ΟΠΑ ([έτος]) και οργανώνω δίκτυο επαγγελματικής δικτύωσης αποφοίτων
> (εκδηλώσεις, γνωριμίες μεταξύ αποφοίτων, χωρίς εμπορικό σκοπό).
> Θα μπορούσατε να συμπεριλάβετε τον παρακάτω σύνδεσμο εγγραφής στο επόμενο newsletter ή να τον προωθήσετε στους αποφοίτους;
> Δεν ζητώ στοιχεία επικοινωνίας. Όποιος ενδιαφέρεται εγγράφεται μόνος του με διπλή επιβεβαίωση (double opt-in).
> Σύνδεσμος: [link φόρμας]
> Ευχαριστώ θερμά,
> [Όνομα] · [LinkedIn]

### b) LinkedIn: send this as a message after the connection is accepted
Free LinkedIn accounts allow only a few personalised connection notes a month, so send the request **without a note** and
send this as a message once they accept:
> Γεια σου [Όνομα], ευχαριστώ για τη σύνδεση! Κι εγώ απόφοιτος/η EMBA ΟΠΑ ([έτος]).
> Στήνουμε δίκτυο αποφοίτων για εκδηλώσεις και γνωριμίες μεταξύ μας, χωρίς εμπορικό σκοπό.
> Αν σε ενδιαφέρει, η εγγραφή είναι εδώ (1 λεπτό, με επιβεβαίωση στο email): [link]
> Κανένα πρόβλημα αν όχι.

### c) Post in the AUEB EMBA LinkedIn group, if there is one
Same text as (b), addressed to everyone.

## 4. Rules when you email the list

- Email **only** rows with `Status = CONFIRMED`. Filter on that before every send.
- Each email goes to one recipient (mail merge, e.g. YAMM or Gmail mail merge). **Never** put recipients in To/CC; that exposes everyone's address.
- Every email carries the person's unsubscribe link. Add a column with `=unsubscribeLink(Token)`
  (or build it as `WEB_APP_URL?a=unsubscribe&t=TOKEN`) and merge it into the footer.
- Don't delete `WITHDRAWN` rows. They are your record not to contact those people again.
- Using the list for anything else, such as selling a service, needs new, separate consent.

## 5. Metrics (check weekly)

| Metric | Target | If below target |
|---|---|---|
| LinkedIn connection acceptance | ≥ 30% | Make your profile headline mention AUEB EMBA |
| Form completion / message sent | ≥ 20% | Shorten the message; lead with the first event, not "a network" |
| Confirmation rate (CONFIRMED / PENDING) | ≥ 70% | Check the spam folder; ask people to look for the email |
| Withdrawal rate per email sent | < 2% | Content isn't relevant or you're sending too often |
