import { SheetsClient } from "../shared/dist/sheets-client.js";
import { ChainConfig, RouteConfig } from "../shared/config-types.js";

export async function loadChainsFromSheet(sheetId: string, serviceAccount: string): Promise<ChainConfig[]> {
  console.log("Loading chains from Google Sheets");
  const sheetsClient = new SheetsClient(sheetId);
  const values = await sheetsClient.getValues("Chains!A:D"); // Assuming Chains sheet with A:D columns
  // Parse values into chain objects
  const chains: ChainConfig[] = values.slice(1).map(row => ({
    chainId: parseInt(row[0]),
    name: row[1],
    rpcUrl: row[2],
    // Add other properties as needed
  }));
  return chains;
}

export async function loadRoutesFromSheet(sheetId: string, serviceAccount: string): Promise<RouteConfig[]> {
  console.log("Loading routes from Google Sheets");
  const sheetsClient = new SheetsClient(sheetId);
  const values = await sheetsClient.getValues("Routes!A:D"); // Assuming Routes sheet with A:D columns
  // Parse values into route objects
  const routes: RouteConfig[] = values.slice(1).map(row => ({
    routeId: row[0],
    pythFeedId: row[1],
    thresholdBps: parseInt(row[2]),
    // Add other properties as needed
  }));
  return routes;
}

