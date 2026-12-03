# Firebase

The browser client initializes Firebase from `firebase-config.js` and performs Google-authenticated, read-only snapshots of the `clients` and `compliance` collections.

The Firebase web API key is a public client identifier, not an authorization boundary. Restrict its API usage where appropriate and enforce access through Firebase Authentication and Firestore Security Rules. Never place service-account credentials or admin keys in this folder.

Compliance due dates accept Firestore `Timestamp`, JavaScript `Date`, ISO dates, or `YYYY-Mon-DD` strings. Fee values are read from common fields such as `complianceFee`, `filingFee`, `serviceFee`, `fee`, or `amount`.
