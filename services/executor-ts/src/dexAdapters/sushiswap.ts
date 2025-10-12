import { Interface } from 'ethers/lib/utils';
import { BigNumber, constants } from 'ethers';
import { SwapStep, Route } from '../types';
import { DexAdapter } from './index';

// ABI simplificado para el router de SushiSwap (compatible con Uniswap V2)
const SUSHISWAP_ROUTER_ABI = [
  'function swapExactTokensForTokens(uint amountIn, uint amountOutMin, address[] calldata path, address to, uint deadline) returns (uint[] memory amounts)',
  'function swapTokensForExactTokens(uint amountOut, uint amountInMax, address[] calldata path, address to, uint deadline) returns (uint[] memory amounts)',
  'function getAmountsOut(uint amountIn, address[] memory path) view returns (uint[] memory amounts)',
  'function getAmountsIn(uint amountOut, address[] memory path) view returns (uint[] memory amounts)',
];

const SUSHISWAP_ROUTER_INTERFACE = new Interface(SUSHISWAP_ROUTER_ABI);

export class SushiSwapAdapter implements DexAdapter {
  name = "sushiswap";
  supportsFlashloan = false; // SushiSwap no soporta flash loans nativamente
  supportsFlashswap = true;

  getCallData(step: SwapStep, route: Route): string {
    const { tokenIn, tokenOut, amountIn, amountOutMin, deadline, routerAddress } = step;

    if (!routerAddress) {
      throw new Error('SushiSwap Router address is required for encoding swap.');
    }

    const path = [tokenIn, tokenOut];

    const encodedData = SUSHISWAP_ROUTER_INTERFACE.encodeFunctionData(
      'swapExactTokensForTokens',
      [
        amountIn, 
        amountOutMin || BigNumber.from(0), 
        path, 
        route.executorAddress, 
        deadline || constants.MaxUint256, 
      ]
    );

    return encodedData;
  }
}

// Función para decodificar un swap (útil para debugging o re-verificación)
export function decodeSushiSwap(data: string): any {
  return SUSHISWAP_ROUTER_INTERFACE.parseTransaction({ data });
}

