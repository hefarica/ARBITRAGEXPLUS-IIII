import 'dotenv/config';

export const SPREADSHEET_ID = process.env.SPREADSHEET_ID!;
export const GOOGLE_SERVICE_ACCOUNT_EMAIL = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL!;
const keyB64 = process.env.GOOGLE_SERVICE_ACCOUNT_KEY_BASE64!;
if (!SPREADSHEET_ID || !GOOGLE_SERVICE_ACCOUNT_EMAIL || !keyB64) {
  throw new Error('Missing env: SPREADSHEET_ID / GOOGLE_SERVICE_ACCOUNT_EMAIL / GOOGLE_SERVICE_ACCOUNT_KEY_BASE64');
}
export const GOOGLE_PRIVATE_KEY = Buffer.from(keyB64, 'base64').toString('utf8');
