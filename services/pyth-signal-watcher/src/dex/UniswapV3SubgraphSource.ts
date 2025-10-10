import { request, gql } from 'graphql-request';
import { DexPriceSource, DexTick } from './DexPriceSource.js';

interface Token {
  symbol: string;
}

interface PoolData {
  token0: Token;
  token1: Token;
  token0Price: string;
  token1Price: string;
}

interface GetPoolDataResponse {
  pool: PoolData;
}

const GET_POOL_DATA = gql`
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

export class UniswapV3SubgraphSource implements DexPriceSource {
  private callbacks: ((tick: DexTick) => void)[] = [];
  private intervalId: NodeJS.Timeout | undefined;
  private chainId: number;
  private poolAddress: string;
  private subgraphUrl: string;
  private routeId: string;

  constructor(chainId: number, poolAddress: string, subgraphUrl: string, routeId: string) {
    this.chainId = chainId;
    this.poolAddress = poolAddress;
    this.subgraphUrl = subgraphUrl;
    this.routeId = routeId;
  }

  async start(): Promise<void> {
    console.log(`Starting Uniswap V3 Subgraph source for pool ${this.poolAddress} on chain ${this.chainId}`);
    this.intervalId = setInterval(async () => {
      try {
        const data = await request<GetPoolDataResponse>(this.subgraphUrl, GET_POOL_DATA, {
          poolAddress: this.poolAddress.toLowerCase(),
        });

        if (data && data.pool) {
          const { token0, token1, token0Price, token1Price } = data.pool;
          const mid = parseFloat(token0Price);

          const tick: DexTick = {
            chainId: this.chainId,
            routeId: this.routeId,
            baseSymbol: token0.symbol,
            quoteSymbol: token1.symbol,
            mid: mid,
            t: Date.now(),
          };
          this.callbacks.forEach(cb => cb(tick));
        }
      } catch (error) {
        console.error(`Error fetching Uniswap V3 data for pool ${this.poolAddress}:`, error);
      }
    }, 5000);
  }

  onTick(cb: (tick: DexTick) => void): void {
    this.callbacks.push(cb);
  }

  async stop(): Promise<void> {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = undefined;
    }
    console.log(`Stopped Uniswap V3 Subgraph source for pool ${this.poolAddress}`);
  }
}

