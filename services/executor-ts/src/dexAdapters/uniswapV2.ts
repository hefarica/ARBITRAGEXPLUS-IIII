import { Interface } from 'ethers/lib/utils';
import { BigNumber, constants } from 'ethers';
import { SwapStep, Route } from '../types';
import { DexAdapter } from './index';

// ABI simplificado para el router de Uniswap V2 (o compatibles como SushiSwap V2)
const UNISWAP_V2_ROUTER_ABI = [
  'function swapExactTokensForTokens(uint amountIn, uint amountOutMin, address[] calldata path, address to, uint deadline) returns (uint[] memory amounts)',
  'function swapTokensForExactTokens(uint amountOut, uint amountInMax, address[] calldata path, address to, uint deadline) returns (uint[] memory amounts)',
  'function getAmountsOut(uint amountIn, address[] memory path) view returns (uint[] memory amounts)',
  'function getAmountsIn(uint amountOut, address[] memory path) view returns (uint[] memory amounts)',
];

const UNISWAP_V2_ROUTER_INTERFACE = new Interface(UNISWAP_V2_ROUTER_ABI);

export class UniswapV2Adapter implements DexAdapter {
  name = "uniswapv2";
  supportsFlashloan = false; // Uniswap V2 no soporta flash loans nativamente
  supportsFlashswap = true; // Se puede realizar un flash swap a través de un contrato intermediario

  getCallData(step: SwapStep, route: Route): string {
    const { tokenIn, tokenOut, amountIn, amountOutMin, deadline, routerAddress } = step;

    if (!routerAddress) {
      throw new Error('Uniswap V2 Router address is required for encoding swap.');
    }

    const path = [tokenIn, tokenOut];

    const encodedData = UNISWAP_V2_ROUTER_INTERFACE.encodeFunctionData(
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
export function decodeUniswapV2Swap(data: string): any {
  return UNISWAP_V2_ROUTER_INTERFACE.parseTransaction({ data });
}

