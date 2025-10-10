export interface ChainConfig {
  chainId: number;
  name: string;
  rpcUrl: string;
}

export interface RouteConfig {
  routeId: string;
  pythFeedId: string;
  thresholdBps: number;
}

