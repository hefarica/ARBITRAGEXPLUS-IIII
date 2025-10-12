import { Interface } from 'ethers/lib/utils';
import { BigNumber, constants } from 'ethers';
import { SwapStep, Route } from '../types';
import { DexAdapter } from './index';

// ABI simplificado para el router de PancakeSwap (compatible con Uniswap V2)
const PANCAKESWAP_ROUTER_ABI = [
  'function swapExactTokensForTokens(uint amountIn, uint amountOutMin, address[] calldata path, address to, uint deadline) returns (uint[] memory amounts)',
  'function swapTokensForExactTokens(uint amountOut, uint amountInMax, address[] calldata path, address to, uint deadline) returns (uint[] memory amounts)',
  'function getAmountsOut(uint amountIn, address[] memory path) view returns (uint[] memory amounts)',
  'function getAmountsIn(uint amountOut, address[] memory path) view returns (uint[] memory amounts)',
];

const PANCAKESWAP_ROUTER_INTERFACE = new Interface(PANCAKESWAP_ROUTER_ABI);

export class PancakeSwapAdapter implements DexAdapter {
  name = "pancakeswap";
  supportsFlashloan = false; // PancakeSwap no soporta flash loans nativamente
  supportsFlashswap = true;

  getCallData(step: SwapStep, route: Route): string {
    const { tokenIn, tokenOut, amountIn, amountOutMin, deadline, routerAddress } = step;

    if (!routerAddress) {
      throw new Error('PancakeSwap Router address is required for encoding swap.');
    }

    const path = [tokenIn, tokenOut];

    const encodedData = PANCAKESWAP_ROUTER_INTERFACE.encodeFunctionData(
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
export function decodePancakeSwap(data: string): any {
  return PANCAKESWAP_ROUTER_INTERFACE.parseTransaction({ data });
}

