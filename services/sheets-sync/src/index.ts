import 'dotenv/config';
import { writeRows } from '../../shared/sheets.js';

/**
 * This service expects you to feed it with computed rows (e.g., via IPC or a file drop).
 * Here we only show the writer stub; you should connect it with your engine outputs.
 */

const SHEET_ID = process.env.SHEET_ID!;
const INTERVAL = Number(process.env.SHEETS_WRITE_INTERVAL_MS || 10000);

// Example row build. Replace with your actual buffer reading.
function buildRows(): (string|number|boolean)[][] {
  // No hardcoded data — your engine should provide the actual numbers.
  return [
    ["RouteID","ChainId","BaseSymbol","QuoteSymbol","DexId","PoolType","PoolLocator","ThresholdBps","MidDex","PythRef","SpreadBps","Sigma","SharpeProxy","dGdL","Eligible","VariableBinaria","Prioridad","LastUpdatedAt"],
    // Actual rows go here
  ];
}

async function loop() {
  const rows = buildRows();
  await writeRows(SHEET_ID, 'MATEMÁTICA ESTRATÉGICA!A1:R', rows);
}

setInterval(() => { loop().catch(console.error); }, INTERVAL);
