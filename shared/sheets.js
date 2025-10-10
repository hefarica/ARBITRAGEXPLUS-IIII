import { GoogleAuth } from 'google-auth-library';
import { google } from 'googleapis';
export async function writeRows(spreadsheetId, range, values) {
    try {
        const auth = new GoogleAuth({
            credentials: JSON.parse(Buffer.from(process.env.SERVICE_ACCOUNT_JSON_BASE64, 'base64').toString('utf8')),
            scopes: ['https://www.googleapis.com/auth/spreadsheets'],
        });
        const sheets = google.sheets({
            version: 'v4',
            auth,
        });
        const request = {
            spreadsheetId,
            range,
            valueInputOption: 'USER_ENTERED',
            resource: {
                values,
            },
        };
        const response = await sheets.spreadsheets.values.update(request);
        console.log(`Sheets updated: ${response.data.updatedCells} cells.`);
        return response.data;
    }
    catch (error) {
        console.error('Error writing to Google Sheets:', error);
        throw error;
    }
}
