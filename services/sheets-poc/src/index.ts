import 'dotenv/config';
import { google, sheets_v4 } from 'googleapis';
import { JWT } from 'google-auth-library';

console.log('GOOGLE_SERVICE_ACCOUNT_EMAIL:', process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL);
console.log('GOOGLE_SERVICE_ACCOUNT_KEY_BASE64:', process.env.GOOGLE_SERVICE_ACCOUNT_KEY_BASE64);
console.log('SHEET_ID:', process.env.SHEET_ID);


const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL!;
const key = Buffer.from(process.env.GOOGLE_SERVICE_ACCOUNT_KEY_BASE64!, 'base64').toString('utf8');
const SPREADSHEET_ID = process.env.SHEET_ID!;

const auth = new JWT({ email, key, scopes: ['https://www.googleapis.com/auth/spreadsheets'] });
const sheets = google.sheets({ version: 'v4', auth });

export async function writeHeartbeat() {
  const now = new Date().toISOString();
  await sheets.spreadsheets.values.update({
    spreadsheetId: SPREADSHEET_ID,
    range: 'Hoja 5!A10:C10',
    valueInputOption: 'RAW',
    requestBody: { values: [['heartbeat', now, 'ok']] }
  });
}

export async function readRoutes() {
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId: SPREADSHEET_ID,
    range: 'Hoja 5!A1:K200'
  });
  return res.data.values ?? [];
}

async function main() {
  console.log("Writing heartbeat to Google Sheets...");
  await writeHeartbeat();
  console.log("Heartbeat written successfully.");
}

main().catch(console.error);

