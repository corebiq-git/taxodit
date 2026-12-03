const { initializeApp } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');
const { google } = require('googleapis');
const { onRequest } = require('firebase-functions/v2/https');
const { normalizeComplianceRows } = require('./src/compliance-sheet');

initializeApp();

const SPREADSHEET_ID = '119vtJjtX5t_bhHfPrtX8EBjvvT6RL6Cykd-SsnJDHH4';
const SHEET_TAB = 'Sheet1';
const SHEETS_READ_SCOPE = 'https://www.googleapis.com/auth/spreadsheets.readonly';

exports.listComplianceFilings = onRequest(
  { region: 'us-central1', cors: true },
  async (request, response) => {
    response.set('Cache-Control', 'private, no-store');
    if (request.method !== 'GET') {
      response.set('Allow', 'GET');
      return response.status(405).json({ error: 'Only GET requests are supported.' });
    }

    const authorization = request.get('authorization') || '';
    const tokenMatch = authorization.match(/^Bearer\s+(.+)$/i);
    if (!tokenMatch) {
      return response.status(401).json({ error: 'Sign in with an authorized TAXODIT account.' });
    }

    let decodedToken;
    try {
      decodedToken = await getAuth().verifyIdToken(tokenMatch[1], true);
    } catch (error) {
      console.warn('Rejected an invalid or revoked Firebase ID token.', error.code || error.message);
      return response.status(401).json({ error: 'Firebase sign-in is invalid or expired.' });
    }

    if (decodedToken.taxoditAdmin !== true) {
      return response.status(403).json({ error: 'This account is not authorized to read compliance records.' });
    }

    try {
      const auth = new google.auth.GoogleAuth({ scopes: [SHEETS_READ_SCOPE] });
      const sheets = google.sheets({ version: 'v4', auth: await auth.getClient() });
      const result = await sheets.spreadsheets.values.get({
        spreadsheetId: SPREADSHEET_ID,
        range: `'${SHEET_TAB}'!A:Z`,
        valueRenderOption: 'UNFORMATTED_VALUE',
        dateTimeRenderOption: 'SERIAL_NUMBER'
      });
      const records = normalizeComplianceRows(result.data.values || []);

      return response.status(200).json({
        source: 'google-sheets',
        syncedAt: new Date().toISOString(),
        records
      });
    } catch (error) {
      console.error('Could not load compliance records from Google Sheets.', error);
      const message = error.message && error.message.startsWith('Missing required columns:')
        ? error.message
        : 'Could not read the Compliance Sheet. Check that the Sheets API is enabled and the function service account has Viewer access.';
      return response.status(502).json({ error: message });
    }
  }
);
