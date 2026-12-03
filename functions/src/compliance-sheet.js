const REQUIRED_HEADERS = [
  'complianceid',
  'clientname',
  'compliancename',
  'compliancestatus',
  'paymentstatus',
  'duedate',
  'compliancefee'
];

function parseSheetAmount(value, rowNumber, fieldName) {
  if (value === undefined || value === null || String(value).trim() === '') return null;
  if (typeof value === 'number' && Number.isFinite(value)) return value;

  const amount = Number(String(value).trim().replace(/[₹,\s]/g, ''));
  if (!Number.isFinite(amount)) {
    throw new Error(`${fieldName} on row ${rowNumber} must be a numeric amount.`);
  }
  return amount;
}

function formatSheetDate(value) {
  if (typeof value === 'number' && Number.isFinite(value)) {
    const date = new Date(Date.UTC(1899, 11, 30) + Math.floor(value) * 86400000);
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${date.getUTCFullYear()}-${months[date.getUTCMonth()]}-${String(date.getUTCDate()).padStart(2, '0')}`;
  }
  return value === undefined || value === null ? '' : String(value).trim();
}

function normalizeComplianceRows(values) {
  if (!Array.isArray(values) || !values.length) {
    throw new Error('The Compliance Sheet is empty or has no header row.');
  }

  const headers = values[0].map(value => String(value || '').trim().toLowerCase());
  const columnIndexes = new Map(headers.map((header, index) => [header, index]));
  const missingHeaders = REQUIRED_HEADERS.filter(header => !columnIndexes.has(header));
  if (missingHeaders.length) {
    throw new Error(`Missing required columns: ${missingHeaders.join(', ')}.`);
  }

  return values.slice(1).flatMap((row, index) => {
    const rowNumber = index + 2;
    if (!Array.isArray(row) || !row.some(value => String(value || '').trim())) return [];

    const rawCell = header => {
      const columnIndex = columnIndexes.get(header.toLowerCase());
      return columnIndex === undefined ? '' : row[columnIndex];
    };
    const cell = header => {
      const value = rawCell(header);
      return value === undefined || value === null ? '' : String(value).trim();
    };

    return [{
      id: cell('complianceId') || `SHEET-${rowNumber}`,
      client: cell('clientName') || 'Client not specified',
      service: cell('complianceName') || 'Compliance record',
      status: cell('complianceStatus') || 'Unknown',
      paymentStatus: cell('paymentStatus'),
      dueDate: formatSheetDate(rawCell('dueDate')),
      amount: parseSheetAmount(rawCell('complianceFee'), rowNumber, 'complianceFee'),
      folder: cell('taskFolderLink'),
      complianceDate: formatSheetDate(rawCell('complianceDate')),
      period: cell('complianceperiod'),
      priority: cell('priority'),
      governmentFee: parseSheetAmount(rawCell('complianceGovtFee'), rowNumber, 'complianceGovtFee'),
      notes: cell('notes'),
      filedAt: formatSheetDate(rawCell('filedat'))
    }];
  });
}

module.exports = { formatSheetDate, normalizeComplianceRows };
