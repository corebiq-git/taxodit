# Firebase

The browser client initializes Firebase from `firebase-config.js` and performs Google-authenticated, read-only snapshots of the `clients` and `compliance` collections. Compliance Sheet records are read by the authenticated `listComplianceFilings` Cloud Function and displayed as a separate read-only source.

The Firebase web API key is a public client identifier, not an authorization boundary. Restrict its API usage where appropriate and enforce access through Firebase Authentication and Firestore Security Rules. Never place service-account credentials or admin keys in this folder.

Compliance due dates accept Firestore `Timestamp`, JavaScript `Date`, ISO dates, or `YYYY-Mon-DD` strings. Fee values are read from common fields such as `complianceFee`, `filingFee`, `serviceFee`, `fee`, or `amount`.

The Cloud Function reads the `Sheet1` tab using Google Application Default Credentials, requires the `taxoditAdmin: true` Firebase custom claim, and requires the function runtime service account to have Viewer access to the spreadsheet. See [functions/README.md](../../functions/README.md) for deployment and administrator setup.
