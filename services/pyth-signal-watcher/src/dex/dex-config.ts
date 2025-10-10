export interface DexPoolConfig {
  chainId: number;
  poolAddress: string;
  subgraphUrl: string;
  routeId: string;
}

export const DEX_CONFIGS: DexPoolConfig[] = [
  {
    chainId: 1, // Ethereum Mainnet
    poolAddress: "0x8ad599c3a0ff1de082011efddc58f1908eb6e6d8", // WETH/USDC 0.05% pool on Uniswap V3
    subgraphUrl: "https://gateway.thegraph.com/api/523977fa1420973a180e33914d974613/subgraphs/id/5zvR82QoaXYFyDEKLZ9t6v9adgnptxYpKpSbxtgVENFV",
    routeId: "ETH-USDC-UNISWAPV3",
  },
  // Add more DEX configurations here as needed
];

