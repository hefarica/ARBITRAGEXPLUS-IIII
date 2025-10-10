import { request, gql } from 'graphql-request';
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
    chainId;
    poolAddress;
    subgraphUrl;
    routeId;
    constructor(chainId, poolAddress, subgraphUrl, routeId) {
        this.chainId = chainId;
        this.poolAddress = poolAddress;
        this.subgraphUrl = subgraphUrl;
        this.routeId = routeId;
    }
    async start() {
        console.log(`Starting Uniswap V3 Subgraph source for pool ${this.poolAddress} on chain ${this.chainId}`);
        this.intervalId = setInterval(async () => {
            try {
                const data = await request(this.subgraphUrl, GET_POOL_DATA, {
                    poolAddress: this.poolAddress.toLowerCase(),
                });
                if (data && data.pool) {
                    const { token0, token1, token0Price, token1Price } = data.pool;
                    const mid = parseFloat(token0Price);
                    const tick = {
                        chainId: this.chainId,
                        routeId: this.routeId,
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
        }, 5000);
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
