import 'dotenv/config';
import { loadChainsFromSheet } from '../../../config/loader.js';
import { loadThresholds } from './utils/sheets.js';
import { getPythRefPrice } from './utils/pyth.js';
import { UniswapV3SubgraphSource } from './dex/UniswapV3SubgraphSource.js';
const SHEET_ID = process.env.SHEET_ID;
const SA = process.env.SERVICE_ACCOUNT_JSON_BASE64;
const FAST_TICK_MS = Number(process.env.FAST_TICK_MS || 50);
const routeState = new Map();
async function main() {
    // These will eventually come from Sheets
    const chains = await loadChainsFromSheet(SHEET_ID, SA);
    const thresholds = await loadThresholds(SHEET_ID, SA);
    // Placeholder for now, these should be dynamically created based on Sheets config
    const exampleChainId = 1; // Ethereum Mainnet
    const examplePoolAddress = "0x8ad599c3a0ff1de082011efddc58f1908eb6e6d8"; // WETH/USDC 0.05% pool on Uniswap V3
    const uniswapSource = new UniswapV3SubgraphSource(exampleChainId, examplePoolAddress);
    uniswapSource.onTick((tick) => {
        let state = routeState.get(tick.routeId);
        if (!state) {
            state = {};
            routeState.set(tick.routeId, state);
        }
        state.lastMid = tick.mid;
        // console.log(`DEX Tick for ${tick.routeId}: ${tick.mid}`);
    });
    await uniswapSource.start();
    setInterval(async () => {
        // refresh thresholds (cached)
        // await loadThresholds(SHEET_ID, SA); // Disabled for now as Sheets is pending
        // evaluate triggers
        for (const [routeId, st] of routeState.entries()) {
            // const th = thresholds.get(routeId); // Disabled for now as Sheets is pending
            const th = { pythFeedId: "0xff61494a906cecd56715732721e3571b806601bc483200000000000000000000", thresholdBps: 50 }; // Placeholder threshold
            if (!th || st.lastMid === undefined)
                continue;
            if (th.pythFeedId && (st.lastPyth === undefined || Math.random() < 0.1)) {
                // refresh pyth price occasionally or when absent; off-chain, free
                try {
                    st.lastPyth = await getPythRefPrice(th.pythFeedId);
                }
                catch (e) {
                    console.error(`Error fetching Pyth price for ${th.pythFeedId}:`, e);
                }
            }
            if (st.lastPyth !== undefined) {
                st.spreadBps = ((st.lastMid - st.lastPyth) / st.lastPyth) * 1e4;
            }
            // Emit opportunity to your executor queue if abs(spread) > threshold
            if (st.spreadBps !== undefined && Math.abs(st.spreadBps) > (th.thresholdBps || 0)) {
                console.log(`Opportunity for ${routeId}: Spread ${st.spreadBps?.toFixed(2)} bps (DEX: ${st.lastMid}, Pyth: ${st.lastPyth})`);
                // TODO: push to executor (IPC / message queue)
                // e.g., process.stdout.write(JSON.stringify({ type:\'OPP\', routeId, spread: st.spreadBps }) + \'\n\');
            }
        }
    }, FAST_TICK_MS);
}
main().catch((e) => { console.error(e); process.exit(1); });
