import { google, sheets_v4 } from 'googleapis';
import { JWT } from 'google-auth-library';
import { SPREADSHEET_ID, GOOGLE_SERVICE_ACCOUNT_EMAIL, GOOGLE_PRIVATE_KEY } from './config.js';

export class SheetsClient {
  private sheets: sheets_v4.Sheets;
  constructor(private spreadsheetId = SPREADSHEET_ID) {
    const scopes = ['https://www.googleapis.com/auth/spreadsheets'];
    const auth = new JWT({
      email: GOOGLE_SERVICE_ACCOUNT_EMAIL,
      key: GOOGLE_PRIVATE_KEY,
      scopes
    });
    this.sheets = google.sheets({ version: 'v4', auth });
  }

  async getValues(range: string) {
    const res = await this.sheets.spreadsheets.values.get({
      spreadsheetId: this.spreadsheetId,
      range
    });
    return res.data.values ?? [];
  }

  async batchUpdate(requests: sheets_v4.Schema$Request[]) {
    const res = await this.sheets.spreadsheets.batchUpdate({
      spreadsheetId: this.spreadsheetId,
      requestBody: { requests }
    });
    return res.data;
  }

  async writeRange(range: string, values: (string|number|boolean|null)[][]) {
    await this.sheets.spreadsheets.values.update({
      spreadsheetId: this.spreadsheetId,
      range,
      valueInputOption: 'RAW',
      requestBody: { values }
    });
  }
}
