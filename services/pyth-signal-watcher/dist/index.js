import 'dotenv/config';
import { loadChainsFromSheet, loadRoutesFromSheet } from '../../../config/loader.ts';
import { getPythRefPrice } from './utils/pyth.js';
import { UniswapV3SubgraphSource } from './dex/UniswapV3SubgraphSource.js';
import { DEX_CONFIGS } from './dex/dex-config.js';
import { ensureSheetExists } from '../../../shared/sheets-client.js';
const SPREADSHEET_ID = process.env.SPREADSHEET_ID;
const SA = process.env.GOOGLE_APPLICATION_CREDENTIALS;
const FAST_TICK_MS = Number(process.env.FAST_TICK_MS || 50);
const SHEET_REFRESH_INTERVAL_MS = Number(process.env.SHEET_REFRESH_INTERVAL_MS || 60000); // Refresh every 60 seconds by default
const routeState = new Map();
async function main() {
    await ensureSheetExists(SPREADSHEET_ID, "Chains");
    await ensureSheetExists(SPREADSHEET_ID, "Routes");
    let chains = await loadChainsFromSheet(SPREADSHEET_ID, SA);
    let routes = await loadRoutesFromSheet(SPREADSHEET_ID, SA);
    const dexSources = [];
    for (const config of DEX_CONFIGS) {
        const uniswapSource = new UniswapV3SubgraphSource(config.chainId, config.poolAddress, config.subgraphUrl, config.routeId);
        uniswapSource.onTick((tick) => {
            let state = routeState.get(tick.routeId);
            if (!state) {
                state = {};
                routeState.set(tick.routeId, state);
            }
            state.lastMid = tick.mid;
            // console.log(`DEX Tick for ${tick.routeId}: ${tick.mid}`);
        });
        dexSources.push(uniswapSource);
        await uniswapSource.start();
    }
    // Initialize routeState with data from sheets
    for (const route of routes) {
        let state = routeState.get(route.routeId);
        if (!state) {
            state = {};
            routeState.set(route.routeId, state);
        }
        state.pythFeedId = route.pythFeedId;
        state.thresholdBps = route.thresholdBps;
    }
    // Periodically refresh routes and thresholds from sheets
    setInterval(async () => {
        console.log("Refreshing routes and chains from Google Sheets...");
        chains = await loadChainsFromSheet(SPREADSHEET_ID, SA);
        routes = await loadRoutesFromSheet(SPREADSHEET_ID, SA);
        for (const route of routes) {
            let state = routeState.get(route.routeId);
            if (!state) {
                state = {};
                routeState.set(route.routeId, state);
            }
            state.pythFeedId = route.pythFeedId;
            state.thresholdBps = route.thresholdBps;
        }
    }, SHEET_REFRESH_INTERVAL_MS);
    setInterval(async () => {
        // evaluate triggers
        for (const [routeId, st] of routeState.entries()) {
            if (!st.thresholdBps || st.lastMid === undefined)
                continue;
            if (st.pythFeedId && (st.lastPyth === undefined || Math.random() < 0.1)) {
                try {
                    st.lastPyth = await getPythRefPrice(st.pythFeedId);
                }
                catch (e) {
                    console.error(`Error fetching Pyth price for ${st.pythFeedId}:`, e);
                }
            }
            if (st.lastPyth !== undefined) {
                st.spreadBps = ((st.lastMid - st.lastPyth) / st.lastPyth) * 1e4;
            }
            if (st.spreadBps !== undefined && Math.abs(st.spreadBps) > (st.thresholdBps || 0)) {
                console.log(`Opportunity for ${routeId}: Spread ${st.spreadBps?.toFixed(2)} bps (DEX: ${st.lastMid}, Pyth: ${st.lastPyth})`);
                // TODO: push to executor (IPC / message queue)
            }
        }
    }, FAST_TICK_MS);
}
main().catch((e) => { console.error(e); process.exit(1); });
