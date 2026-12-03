# TAXODIT Cloud Functions

`listComplianceFilings` reads the `Sheet1` tab from the Compliance spreadsheet using the function runtime's Google identity. It returns read-only rows only to Firebase users with the `taxoditAdmin: true` custom claim. No Google credentials or service-account keys are stored in the repository or browser.

The header row must include `complianceId`, `clientName`, `complianceName`, `dueDate`, `complianceFee`, `complianceStatus`, and `paymentStatus`. Google Sheets date serials are normalized server-side so due-date filters do not depend on spreadsheet locale.

## One-time setup

1. Confirm Firebase billing supports Cloud Functions (Gen 2 requires the Blaze plan), then enable the Google Sheets API in the `cmb-40001` Google Cloud project.
2. Deploy the function with Firebase CLI: `firebase deploy --only functions:listComplianceFilings --project cmb-40001`.
3. In Google Cloud Console, find the function's runtime service account and share the Compliance spreadsheet with it as **Viewer**.
4. Grant the `taxoditAdmin: true` custom claim only to approved Firebase Auth users. From an administrator-controlled environment, authenticate with Google Cloud Application Default Credentials (`gcloud auth application-default login`), then run `node functions/scripts/grant-admin-claim.js <firebase-auth-uid>`. The script preserves existing custom claims. Have the user sign out and back in after the claim is granted.
5. Restrict Firebase Authentication and Firestore access to approved administrators. The function independently verifies the Firebase ID token and custom claim.

Use the Firebase Emulator Suite for local function testing. The frontend calls the deployed `us-central1` endpoint after Firebase sign-in.

## Tests

Run `npm test` from this directory. Tests cover header validation, field mapping, fee parsing, blank rows, and missing IDs.
