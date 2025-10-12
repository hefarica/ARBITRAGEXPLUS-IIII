import { DexAdapter } from './index';
import { UniswapV2Adapter } from './uniswapV2';
import { UniswapV3Adapter } from './uniswapV3';
import { AaveAdapter } from './aave';
import { BalancerV2Adapter } from './balancerV2';
import { DodoAdapter } from './dodo';
import { KyberElasticAdapter } from './kyberElastic';
import { PancakeSwapAdapter } from './pancakeSwap';
import { SushiSwapAdapter } from './sushiswap';

export interface DexAdapter {
  name: string;
  supportsFlashloan: boolean;
  supportsFlashswap: boolean;
  getCallData(step: any, route: any): string; // Genera el calldata específico para el DEX
}

// Aquí se registrarán todos los adaptadores DEX
const adapters: Record<string, DexAdapter> = {};

export function registerAdapter(adapter: DexAdapter) {
  adapters[adapter.name.toLowerCase()] = adapter;
}

export function getAdapter(name: string): DexAdapter | undefined {
  return adapters[name.toLowerCase()];
}

// Implementaciones de adaptadores específicos (ej. Uniswap V3, Aave, etc.)
registerAdapter(new UniswapV2Adapter());
registerAdapter(new UniswapV3Adapter());
registerAdapter(new AaveAdapter());
registerAdapter(new BalancerV2Adapter());
registerAdapter(new DodoAdapter());
registerAdapter(new KyberElasticAdapter());
registerAdapter(new PancakeSwapAdapter());
registerAdapter(new SushiSwapAdapter());

