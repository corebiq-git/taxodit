# TAXODIT Admin

A responsive, hash-routed administration interface for TAXODIT clients, compliance filings, credentials, settings, and quotes.

## Run locally

Serve this directory over HTTP (for example with the VS Code Live Server extension) and open `index.html`. Firebase Google sign-in requires HTTPS in deployment and an authorized Firebase Auth domain.

## Routes

- `#/dashboard`
- `#/clients`
- `#/compliance`
- `#/credentials`
- `#/settings`
- `#/quotes`
- `#/modules`

## Project layout

```text
assets/
  css/                 Design tokens, application styles, and feature styles
  js/
    core/              State, routing, shared utilities, rendering, startup
    modules/           Dashboard, clients, compliance, quotes, and settings
integrations/
  appscript/           Google Apps Script integration notes
  firebase/            Firebase client config and read-only Firestore adapter
  razorpay/            Quote flow and payment integration notes
functions/             Authenticated Firebase Cloud Function for Compliance Sheet reads
index.html             Application shell
```

## Data and integrations

- Client and compliance Firestore snapshots are read-only and require Google sign-in plus restrictive Firestore rules.
- Compliance Sheet records load through a Firebase Cloud Function after sign-in; the function requires the `taxoditAdmin` custom claim and its runtime service account must have Viewer access to the spreadsheet. See [functions/README.md](functions/README.md).
- Compliance dates are color-coded by urgency: overdue and due-within-three-days are red, due within seven days is amber, later filings are blue, and filed items are green. Summary cards count overdue and next-seven-day filings.
- Compliance filters map `Completed` to Filed, `Awaiting Document`/`Pending` to Pending, and `Ongoing` to Working. Due includes overdue and filings due within three days; Upcoming covers later due dates. Paid/Not Paid filters use the separate `paymentStatus` field.
- Non-Compliance Google Sheets and Drive settings currently open the configured links; their spreadsheet data is not synchronized.
- The Razorpay quote flow is a prototype. Live payment-link creation must be implemented on a trusted backend; never put Razorpay secrets in browser code.
- The Firebase web configuration is client-side by design. It is not a substitute for Firebase Auth or Firestore Security Rules.

The previous `taxodit-app.html` entry point redirects to `index.html`.
