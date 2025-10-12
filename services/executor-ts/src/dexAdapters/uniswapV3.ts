import { Interface } from 'ethers/lib/utils';
import { BigNumber, constants } from 'ethers';
import { SwapStep, Route } from '../types';
import { DexAdapter } from './index';

// ABI simplificado para el router de Uniswap V3
const UNISWAP_V3_ROUTER_ABI = [
  'function exactInputSingle(tuple(address tokenIn, address tokenOut, uint24 fee, address recipient, uint256 deadline, uint256 amountIn, uint256 amountOutMinimum, uint160 sqrtPriceLimitX96) params) returns (uint256 amountOut)',
  'function exactInput(tuple(bytes path, address recipient, uint256 deadline, uint256 amountIn, uint256 amountOutMinimum) params) returns (uint256 amountOut)',
];

const UNISWAP_V3_ROUTER_INTERFACE = new Interface(UNISWAP_V3_ROUTER_ABI);

export class UniswapV3Adapter implements DexAdapter {
  name = "uniswapv3";
  supportsFlashloan = true; // Uniswap V3 soporta flash loans
  supportsFlashswap = true; // Uniswap V3 soporta flash swaps

  getCallData(step: SwapStep, route: Route): string {
    const { tokenIn, tokenOut, amountIn, amountOutMin, deadline, routerAddress, fee, path } = step;

    if (!routerAddress) {
      throw new Error('Uniswap V3 Router address is required for encoding swap.');
    }

    if (path && path.length > 2) {
      // Multi-hop swap
      const encodedData = UNISWAP_V3_ROUTER_INTERFACE.encodeFunctionData(
        'exactInput',
        [
          {
            path: path, 
            recipient: route.executorAddress, 
            deadline: deadline || constants.MaxUint256,
            amountIn: amountIn,
            amountOutMinimum: amountOutMin || BigNumber.from(0),
          },
        ]
      );
      return encodedData;
    } else if (fee !== undefined) {
      // Single-hop swap
      const encodedData = UNISWAP_V3_ROUTER_INTERFACE.encodeFunctionData(
        'exactInputSingle',
        [
          {
            tokenIn: tokenIn,
            tokenOut: tokenOut,
            fee: fee, 
            recipient: route.executorAddress,
            deadline: deadline || constants.MaxUint256,
            amountIn: amountIn,
            amountOutMinimum: amountOutMin || BigNumber.from(0),
            sqrtPriceLimitX96: BigNumber.from(0), 
          },
        ]
      );
      return encodedData;
    } else {
      throw new Error('Invalid Uniswap V3 swap parameters: fee or multi-hop path required.');
    }
  }
}

// Función para decodificar un swap (útil para debugging o re-verificación)
export function decodeUniswapV3Swap(data: string): any {
  return UNISWAP_V3_ROUTER_INTERFACE.parseTransaction({ data });
}

