import { SheetsClient } from './sheets-client.js';
import type { sheets_v4 } from 'googleapis';
const client = new SheetsClient();

const requests: sheets_v4.Schema$Request[] = [
  {
    updateCells: {
      start: { sheetId: 0, rowIndex: 1, columnIndex: 0 },
      fields: 'userEnteredValue',
      rows: [
        { values: [{ userEnteredValue: { stringValue: 'updated via batchUpdate' } }] }
      ]
    }
  }
];

await client.batchUpdate(requests);
console.log('batchUpdate done');
