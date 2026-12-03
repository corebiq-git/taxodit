# Google Apps Script integration

The Compliance Sheet is read through the authenticated Firebase Cloud Function in `functions/`; this project does not expose a public Apps Script endpoint for sensitive tax data. The other configured Sheets and Drive links currently open their Google pages and do not synchronize their data.

Keep any future Apps Script integration authenticated and restricted to approved users. Do not store service-account credentials or shared secrets in browser JavaScript.
