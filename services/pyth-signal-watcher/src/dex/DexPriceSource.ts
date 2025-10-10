export interface DexTick {
  chainId: number;
  routeId: string;
  baseSymbol: string;
  quoteSymbol: string;
  mid: number;        // mid price in quote/base units (off-chain)
  t: number;          // ms epoch
}

export interface DexPriceSource {
  start(): Promise<void>;
  onTick(cb: (tick: DexTick) => void): void;
  stop(): Promise<void>;
}

