import 'dotenv/config';
import { SheetsClient, ensureSheetExists } from "../../../shared/sheets-client.js";
import { ChainConfig, RouteConfig } from "../../../shared/config-types.js";

const SPREADSHEET_ID = process.env.SPREADSHEET_ID!;

async function main() {
  console.log("Testing sheets-sync service...");

  // Ensure sheets exist
  await ensureSheetExists(SPREADSHEET_ID, "Chains");
  await ensureSheetExists(SPREADSHEET_ID, "Routes");

  const sheetsClient = new SheetsClient(SPREADSHEET_ID);

  // Test writing ChainConfig
  const exampleChains: ChainConfig[] = [
    { chainId: 1, name: "Ethereum Mainnet", rpcUrl: "https://mainnet.infura.io/v3/YOUR_INFURA_PROJECT_ID" },
    { chainId: 137, name: "Polygon Mainnet", rpcUrl: "https://polygon-rpc.com" },
  ];
  const chainValues = [["chainId", "name", "rpcUrl"], ...exampleChains.map(c => [c.chainId, c.name, c.rpcUrl])];
  await sheetsClient.writeRange("Chains!A1", chainValues);
  console.log("Example ChainConfigs written to Google Sheets.");

  // Test reading ChainConfig
  const readChainValues = await sheetsClient.getValues("Chains!A:C");
  const readChains: ChainConfig[] = readChainValues.slice(1).map(row => ({
    chainId: parseInt(row[0]),
    name: row[1],
    rpcUrl: row[2],
  }));
  console.log("Read ChainConfigs:", readChains);

  // Test writing RouteConfig
  const exampleRoutes: RouteConfig[] = [
    { routeId: "ETH-USDC-UNISWAPV3", pythFeedId: "0xf29a176935767571871275031026601000000000000000000000000000000000", thresholdBps: 50 },
  ];
  const routeValues = [["routeId", "pythFeedId", "thresholdBps"], ...exampleRoutes.map(r => [r.routeId, r.pythFeedId, r.thresholdBps])];
  await sheetsClient.writeRange("Routes!A1", routeValues);
  console.log("Example RouteConfigs written to Google Sheets.");

  // Test reading RouteConfig
  const readRouteValues = await sheetsClient.getValues("Routes!A:C");
  const readRoutes: RouteConfig[] = readRouteValues.slice(1).map(row => ({
    routeId: row[0],
    pythFeedId: row[1],
    thresholdBps: parseInt(row[2]),
  }));
  console.log("Read RouteConfigs:", readRoutes);

  console.log("sheets-sync service testing completed successfully.");
}

main().catch(console.error);

