import { google, sheets_v4 } from 'googleapis';
import { GoogleAuth } from 'google-auth-library';
import { SPREADSHEET_ID, GOOGLE_SERVICE_ACCOUNT_EMAIL, GOOGLE_APPLICATION_CREDENTIALS } from './config.js';

export class SheetsClient {
  private sheets: sheets_v4.Sheets;
  private auth: GoogleAuth;

  constructor(private spreadsheetId = SPREADSHEET_ID) {
    const scopes = ['https://www.googleapis.com/auth/spreadsheets'];
    this.auth = new GoogleAuth({
      keyFile: GOOGLE_APPLICATION_CREDENTIALS,
      scopes
    });
    this.sheets = google.sheets({ version: 'v4', auth: this.auth });
  }

  async withRetry<T>(fn: () => Promise<T>, retries = 5, delay = 1000): Promise<T> {
    try {
      return await fn();
    } catch (error: any) {
      if (retries > 0 && (error.code === 429 || error.message.includes('Quota exceeded'))) {
        console.warn(`Rate limit exceeded or quota exceeded. Retrying in ${delay / 1000} seconds...`);
        await new Promise(resolve => setTimeout(resolve, delay));
        return this.withRetry(fn, retries - 1, delay * 2);
      } else {
        throw error;
      }
    }
  }

  async getValues(range: string) {
    return this.withRetry(async () => {
      const res = await this.sheets.spreadsheets.values.get({
        spreadsheetId: this.spreadsheetId,
        range
      });
      return res.data.values ?? [];
    });
  }

  async batchUpdate(requests: sheets_v4.Schema$Request[]) {
    return this.withRetry(async () => {
      const res = await this.sheets.spreadsheets.batchUpdate({
        spreadsheetId: this.spreadsheetId,
        requestBody: { requests }
      });
      return res.data;
    });
  }

  async writeRange(range: string, values: (string|number|boolean|null)[][]) {
    return this.withRetry(async () => {
      await this.sheets.spreadsheets.values.update({
        spreadsheetId: this.spreadsheetId,
        range,
        valueInputOption: 'RAW',
        requestBody: { values }
      });
    });
  }
}

export async function writeHeartbeat() {
  const client = new SheetsClient();
  const now = new Date();
  const timestamp = now.toISOString();
  const sheetName = "Heartbeat";
  const range = `${sheetName}!A1`;
  const values = [[`Heartbeat at ${timestamp}`]];

  // Ensure the sheet exists
  await ensureSheetExists(SPREADSHEET_ID, sheetName);

  await client.writeRange(range, values);
}


export async function ensureSheetExists(spreadsheetId: string, sheetName: string) {
  const client = new SheetsClient(spreadsheetId);
  try {
    await client.withRetry(async () => {
      await client.batchUpdate([
        {
          addSheet: {
            properties: {
              title: sheetName,
            },
          },
        },
      ]);
      console.log(`Sheet '${sheetName}' created successfully.`);
    });
  } catch (error: any) {
    if (error.message.includes("already exists")) {
      console.log(`Sheet '${sheetName}' already exists.`);
    } else {
      throw error;
    }
  }
}

