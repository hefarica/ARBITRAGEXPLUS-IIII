import { google } from 'googleapis';
import { JWT } from 'google-auth-library';

const SCOPES = [
  'https://www.googleapis.com/auth/spreadsheets',
  'https://www.googleapis.com/auth/drive.readonly',
];

interface GoogleSheetsConfig {
  clientEmail: string;
  privateKey: string;
  spreadsheetId: string;
}

let sheetsClient: JWT | null = null;

export function initGoogleSheets(config: GoogleSheetsConfig) {
  sheetsClient = new google.auth.JWT(
    config.clientEmail,
    undefined,
    config.privateKey.replace(/\\n/g, '\n'), // Handle escaped newlines
    SCOPES
  );
  console.log('Google Sheets client initialized.');
}

export async function readSheet(range: string): Promise<any[][]> {
  if (!sheetsClient) {
    throw new Error('Google Sheets client not initialized.');
  }
  const sheets = google.sheets({ version: 'v4', auth: sheetsClient });
  try {
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId: process.env.GSHEET_ID,
      range,
    });
    return response.data.values || [];
  } catch (error) {
    console.error('Error reading from Google Sheet:', error);
    throw error;
  }
}

export async function writeSheet(range: string, values: any[][]): Promise<void> {
  if (!sheetsClient) {
    throw new Error('Google Sheets client not initialized.');
  }
  const sheets = google.sheets({ version: 'v4', auth: sheetsClient });
  try {
    await sheets.spreadsheets.values.update({
      spreadsheetId: process.env.GSHEET_ID,
      range,
      valueInputOption: 'USER_ENTERED',
      requestBody: {
        values,
      },
    });
    console.log(`Successfully wrote to ${range}`);
  } catch (error) {
    console.error('Error writing to Google Sheet:', error);
    throw error;
  }
}

export async function ensureSheetExists(sheetTitle: string): Promise<void> {
  if (!sheetsClient) {
    throw new Error('Google Sheets client not initialized.');
  }
  const sheets = google.sheets({ version: 'v4', auth: sheetsClient });
  const spreadsheetId = process.env.GSHEET_ID;

  try {
    const meta = await sheets.spreadsheets.get({
      spreadsheetId,
      fields: 'sheets.properties.title',
    });
    const existingSheets = meta.data.sheets?.map(s => s.properties?.title).filter(Boolean) || [];

    if (!existingSheets.includes(sheetTitle)) {
      await sheets.spreadsheets.batchUpdate({
        spreadsheetId,
        requestBody: {
          requests: [{
            addSheet: {
              properties: { title: sheetTitle },
            },
          }],
        },
      });
      console.log(`Sheet '${sheetTitle}' created.`);
    } else {
      console.log(`Sheet '${sheetTitle}' already exists.`);
    }
  } catch (error) {
    console.error(`Error ensuring sheet '${sheetTitle}' exists:`, error);
    throw error;
  }
}



export async function listNamedRanges(): Promise<any[]> {
  if (!sheetsClient) {
    throw new Error("Google Sheets client not initialized.");
  }
  const sheets = google.sheets({ version: "v4", auth: sheetsClient });
  const spreadsheetId = process.env.GSHEET_ID;

  try {
    const response = await sheets.spreadsheets.get({
      spreadsheetId,
      fields: "namedRanges",
    });
    return response.data.namedRanges || [];
  } catch (error) {
    console.error("Error listing named ranges:", error);
    throw error;
  }
}

export async function getNamedRangeValues(namedRangeName: string): Promise<any[][]> {
  if (!sheetsClient) {
    throw new Error("Google Sheets client not initialized.");
  }
  const sheets = google.sheets({ version: "v4", auth: sheetsClient });
  const spreadsheetId = process.env.GSHEET_ID;

  try {
    const namedRanges = await listNamedRanges();
    const targetRange = namedRanges.find(nr => nr.name === namedRangeName);

    if (!targetRange || !targetRange.range) {
      throw new Error(`Named range "${namedRangeName}" not found or has no associated range.`);
    }

    const response = await sheets.spreadsheets.values.get({
      spreadsheetId,
      range: targetRange.range.sheetId ? `${targetRange.range.sheetId}!${targetRange.range.startRowIndex + 1}:${targetRange.range.endRowIndex}` : targetRange.range.a1Notation,
    });
    return response.data.values || [];
  } catch (error) {
    console.error(`Error getting values for named range "${namedRangeName}":`, error);
    throw error;
  }
}

