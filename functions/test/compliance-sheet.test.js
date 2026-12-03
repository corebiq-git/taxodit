const test = require('node:test');
const assert = require('node:assert/strict');
const { formatSheetDate, normalizeComplianceRows } = require('../src/compliance-sheet');

const headers = [
  'complianceId',
  'complianceDate',
  'complianceName',
  'CompliancePeriod',
  'clientId',
  'clientName',
  'priority',
  'dueDate',
  'complianceFee',
  'complianceGovtFee',
  'Notes',
  'complianceStatus',
  'paymentStatus',
  'filedAt',
  'complianceAknNumber',
  'taskFolderLink',
  'createdAt',
  'updatedAt'
];

test('normalizes the Compliance Sheet columns used by filing cards and filters', () => {
  const records = normalizeComplianceRows([
    headers,
    ['TXD-2026-1041', '2026-12-01', 'GST Annual Return', 'FY 2025-26', 'CL-1', 'Malabar Spice Exports', 'High', '2026-Dec-10', '₹14,500', '₹1,000', 'Prepare annual return', 'Ongoing', 'Not Paid', '', '', 'https://drive.google.com/folder', '', '']
  ]);

  assert.deepEqual(records, [{
    id: 'TXD-2026-1041',
    client: 'Malabar Spice Exports',
    service: 'GST Annual Return',
    status: 'Ongoing',
    paymentStatus: 'Not Paid',
    dueDate: '2026-Dec-10',
    amount: 14500,
    folder: 'https://drive.google.com/folder',
    complianceDate: '2026-12-01',
    period: 'FY 2025-26',
    priority: 'High',
    governmentFee: 1000,
    notes: 'Prepare annual return',
    filedAt: ''
  }]);
});

test('skips blank rows and provides a stable fallback ID for rows without one', () => {
  const records = normalizeComplianceRows([
    headers,
    [],
    ['', '', 'GST Annual Return', '', '', 'Client', '', '', '', '', '', 'Pending', 'Paid']
  ]);

  assert.equal(records.length, 1);
  assert.equal(records[0].id, 'SHEET-3');
  assert.equal(records[0].amount, null);
});

test('reports missing required headers instead of returning empty records', () => {
  assert.throws(
    () => normalizeComplianceRows([['complianceId', 'clientName']]),
    /Missing required columns:/
  );
});

test('rejects invalid non-empty fee amounts with the row number', () => {
  assert.throws(
    () => normalizeComplianceRows([headers, ['ID', '', '', '', '', '', '', '', 'not-a-fee']]),
    /complianceFee on row 2 must be a numeric amount/
  );
});

test('converts Google Sheets date serials without locale-dependent parsing', () => {
  const serial = (Date.UTC(2026, 11, 10) - Date.UTC(1899, 11, 30)) / 86400000;
  assert.equal(formatSheetDate(serial), '2026-Dec-10');
});
