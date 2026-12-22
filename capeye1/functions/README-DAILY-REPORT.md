# CapEye — Daily Management Report email

Emails the branded **"Daily Business Overview — Auto Capital"** every morning at
**07:30 London time** to **ajaykawa71@gmail.com**. Sender shows as
**Daily Business Overview - Auto Capital**.

It reads live Firestore data (`vehicles`, `workflows`, `staff_jobs`) and reports:
vehicle movement, staff productivity (jobs assigned/finished/open), stock
position by stage, reserved count, ready-for-sale count, and every vehicle
**stuck 48 hours+ in a stage**. The email links through to the live dashboard
and the interactive report page.

---

## One-time setup (≈10 minutes)

> This is the same pattern as the Brandon Hall HOD daily email — a scheduled
> Cloud Function + SMTP. You can reuse the **same SMTP details** you use there.

### 1. Make sure the Firebase project is on the Blaze (pay-as-you-go) plan
Scheduled Cloud Functions need Blaze. The daily report is one tiny run a day,
so it stays inside the free allowance — you won't be charged for it in practice.
Firebase Console → ⚙ → Usage and billing → modify plan → Blaze.

### 2. Install the tools (on your computer, once)
```bash
npm install -g firebase-tools
firebase login
cd capeyecommandcentre-main
firebase use capeye-autocapital
```

### 3. Install the function's dependencies
```bash
cd functions
npm install
cd ..
```

### 4. Add your email-sending credentials
Use the **same SMTP values as your Brandon Hall emailer** (host, port, username,
password). For example with SendGrid the user is literally `apikey`:
```bash
firebase functions:config:set \
  smtp.host="smtp.yourprovider.com" \
  smtp.port="587" \
  smtp.user="YOUR_SMTP_USERNAME" \
  smtp.pass="YOUR_SMTP_PASSWORD" \
  smtp.from="Daily Business Overview - Auto Capital <reports@autocapital.co.uk>" \
  report.to="ajaykawa71@gmail.com" \
  report.appurl="https://www.capeye.co.uk"
```
- `smtp.from` is what recipients see as the sender name — keep it as
  **Daily Business Overview - Auto Capital**. The email address in the angle
  brackets must be one your SMTP provider allows you to send from.
- To send to more than one person later, use a comma-separated list in
  `report.to`.

### 5. Deploy
```bash
firebase deploy --only functions
```

That's it — the report now sends automatically every morning at 07:30.

---

## Test it right now (without waiting for the morning)
After deploying, open the manual trigger URL once in your browser:

```
https://europe-west2-capeye-autocapital.cloudfunctions.net/sendReportNow
```

It builds and sends the report immediately and shows a short confirmation.
(You can delete/ignore this trigger later; the scheduled one runs on its own.)

---

## Changing the time or recipient
- **Time:** edit the schedule in `functions/index.js`
  (`.schedule('30 7 * * *')` is 07:30; e.g. `'0 8 * * 1-5'` = 08:00 weekdays only),
  then `firebase deploy --only functions`.
- **Recipient:** re-run the `functions:config:set` command with a new
  `report.to`, then redeploy.

---

## If you'd rather not deploy a Cloud Function
The interactive report lives at **`management-report.html`** in the app and is
linked in the top navigation as **Daily Report**. It builds the same summary in
the browser and has a **Print / PDF** button — so even without the automated
email, management can open it any time, or you can print it to PDF and send it.
