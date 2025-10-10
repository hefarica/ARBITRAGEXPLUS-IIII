import { google } from 'googleapis';
import { GoogleAuth } from 'google-auth-library';

export type RouteThreshold = {
  routeId: string;
  chainId: number;
  thresholdBps: number;
  pythFeedId?: string;
};

let cache: { byRoute: Map<string, RouteThreshold>, ts: number } = { byRoute: new Map(), ts: 0 };

export async function loadThresholds(sheetId: string, saB64: string): Promise<Map<string, RouteThreshold>> {
  const now = Date.now();
  if (now - cache.ts < 5000 && cache.byRoute.size) return cache.byRoute; // 5s cache
   const creds = JSON.parse(Buffer.from(saB64, 'base64').toString('utf8'));
  const auth = new GoogleAuth({
    credentials: creds,
    scopes: ['https://www.googleapis.com/auth/spreadsheets.readonly'],
  });
  const sheets = google.sheets({ version: 'v4', auth });
  const { data } = await sheets.spreadsheets.values.get({ spreadsheetId: sheetId, range: 'ROUTES!A1:H' });
  const rows = data.values || [];
  const head = rows[0].map((h: string) => h.trim());
  const objs = rows.slice(1).map((r: string[]) => Object.fromEntries(head.map((k: string, i: number) => [k, r[i] ?? ''])));
  const m = new Map<string, RouteThreshold>();
  for (const o of objs) {
    if ((o['Activo?'] || '').toUpperCase() !== 'TRUE') continue;
    const rt: RouteThreshold = {
      routeId: o['RouteID'],
      chainId: Number(o['ChainId']),
      thresholdBps: Number(o['ThresholdBps'] || 0),
      pythFeedId: o['PythFeedId'] || undefined
    };
    m.set(rt.routeId, rt);
  }
  cache = { byRoute: m, ts: now };
  return m;
}

