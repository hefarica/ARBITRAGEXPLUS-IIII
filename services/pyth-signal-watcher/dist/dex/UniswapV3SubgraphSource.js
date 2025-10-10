import { request, gql } from 'graphql-request';
// Placeholder for Uniswap V3 Subgraph URL. This should ideally come from Sheets.
const UNISWAP_V3_SUBGRAPH_URL = process.env.UNISWAP_V3_SUBGRAPH_URL || 'https://api.thegraph.com/subgraphs/name/uniswap/uniswap-v3';
// Example query to fetch pool data. This would be dynamic based on routes from Sheets.
const GET_POOL_DATA = gql `
  query getPoolData($poolAddress: String!) {
    pool(id: $poolAddress) {
      token0 {
        symbol
      }
      token1 {
        symbol
      }
      token0Price
      token1Price
    }
  }
`;
export class UniswapV3SubgraphSource {
    callbacks = [];
    intervalId;
    poolAddress; // Example: This would come from Sheets for a specific route
    chainId; // Example: This would come from Sheets
    constructor(chainId, poolAddress) {
        this.chainId = chainId;
        this.poolAddress = poolAddress;
    }
    async start() {
        console.log(`Starting Uniswap V3 Subgraph source for pool ${this.poolAddress} on chain ${this.chainId}`);
        this.intervalId = setInterval(async () => {
            try {
                const data = await request(UNISWAP_V3_SUBGRAPH_URL, GET_POOL_DATA, {
                    poolAddress: this.poolAddress.toLowerCase(),
                });
                if (data && data.pool) {
                    const { token0, token1, token0Price, token1Price } = data.pool;
                    // Assuming token0Price is price of token0 in terms of token1
                    // And token1Price is price of token1 in terms of token0
                    // We need to decide which one is 'mid' based on base/quote from Sheets
                    const mid = parseFloat(token0Price); // Example: this logic needs refinement based on actual base/quote
                    const tick = {
                        chainId: this.chainId,
                        routeId: `UNIV3-${this.poolAddress}`,
                        baseSymbol: token0.symbol,
                        quoteSymbol: token1.symbol,
                        mid: mid,
                        t: Date.now(),
                    };
                    this.callbacks.forEach(cb => cb(tick));
                }
            }
            catch (error) {
                console.error(`Error fetching Uniswap V3 data for pool ${this.poolAddress}:`, error);
            }
        }, 5000); // Fetch every 5 seconds
    }
    onTick(cb) {
        this.callbacks.push(cb);
    }
    async stop() {
        if (this.intervalId) {
            clearInterval(this.intervalId);
            this.intervalId = undefined;
        }
        console.log(`Stopped Uniswap V3 Subgraph source for pool ${this.poolAddress}`);
    }
}
