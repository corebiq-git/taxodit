const { applicationDefault, initializeApp } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');

const uid = process.argv[2];
if (!uid) {
  console.error('Usage: node scripts/grant-admin-claim.js <firebase-auth-uid>');
  process.exitCode = 1;
} else {
  initializeApp({
    credential: applicationDefault(),
    projectId: 'cmb-40001'
  });

  getAuth().getUser(uid)
    .then(user => getAuth().setCustomUserClaims(uid, {
      ...(user.customClaims || {}),
      taxoditAdmin: true
    }))
    .then(() => console.log(`Granted taxoditAdmin to Firebase user ${uid}.`))
    .catch(error => {
      console.error('Could not grant the TAXODIT admin claim.', error);
      process.exitCode = 1;
    });
}
