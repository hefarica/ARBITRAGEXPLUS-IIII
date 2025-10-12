import { google } from 'googleapis';
import { JWT } from 'google-auth-library';
import { SPREADSHEET_ID, GOOGLE_SERVICE_ACCOUNT_EMAIL, GOOGLE_PRIVATE_KEY } from './config';

export class SheetsClient {
  constructor(private spreadsheetId = SPREADSHEET_ID) {}

  private auth() {
    const scopes = ['https://www.googleapis.com/auth/spreadsheets'];
    return new JWT({
      email: GOOGLE_SERVICE_ACCOUNT_EMAIL,
      key: GOOGLE_PRIVATE_KEY,
      scopes
    });
  }

  async getValues(range: string) {
    const sheets = google.sheets({ version: 'v4', auth: this.auth() });
    const res = await sheets.spreadsheets.values.get({ spreadsheetId: this.spreadsheetId, range });
    return res.data.values ?? [];
  }
}
