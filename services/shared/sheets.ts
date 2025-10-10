import { google } from 'googleapis';
import { JWT } from 'google-auth-library';

export function mkSheetsClient(base64Json: string) {
  const creds = JSON.parse(Buffer.from(base64Json, 'base64').toString('utf8'));
  const auth = new JWT({
    email: creds.client_email,
    key: creds.private_key,
    scopes: ['https://www.googleapis.com/auth/spreadsheets']
  });
  const sheets = google.sheets({ version: 'v4', auth });
  return sheets;
}

export async function writeRows(sheetId: string, range: string, rows: (string|number|boolean)[][]) {
  const sheets = mkSheetsClient(process.env.SERVICE_ACCOUNT_JSON_BASE64!);
  await sheets.spreadsheets.values.update({
    spreadsheetId: sheetId,
    range,
    valueInputOption: 'RAW',
    requestBody: { values: rows }
  });
}

export async function batchUpdate(sheetId: string, requests: any[]) {
  const sheets = mkSheetsClient(process.env.SERVICE_ACCOUNT_JSON_BASE64!);
  await sheets.spreadsheets.batchUpdate({
    spreadsheetId: sheetId,
    requestBody: { requests }
  });
}
