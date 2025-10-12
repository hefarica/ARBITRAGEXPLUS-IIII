import 'dotenv/config';

export const SPREADSHEET_ID = process.env.SPREADSHEET_ID as string;
export const GOOGLE_SERVICE_ACCOUNT_EMAIL = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL as string;
const keyB64 = process.env.GOOGLE_SERVICE_ACCOUNT_KEY_BASE64 as string;
if (!SPREADSHEET_ID || !GOOGLE_SERVICE_ACCOUNT_EMAIL || !keyB64) {
  throw new Error('Missing env vars');
}
export const GOOGLE_PRIVATE_KEY = Buffer.from(keyB64, 'base64').toString('utf8');
