import { Interface } from 'ethers/lib/utils';
import { BigNumber, constants } from 'ethers';
import { SwapStep, Route } from '../types';
import { DexAdapter } from './index';

// ABI simplificado para el router de Kyber Elastic
const KYBER_ELASTIC_ROUTER_ABI = [
  'function swap(address tokenIn, address tokenOut, uint256 amountIn, uint256 minAmountOut, address recipient, uint256 deadline) payable returns (uint256 amountOut)',
];

const KYBER_ELASTIC_ROUTER_INTERFACE = new Interface(KYBER_ELASTIC_ROUTER_ABI);

export class KyberElasticAdapter implements DexAdapter {
  name = "kyberelastic";
  supportsFlashloan = false; // Kyber Elastic no soporta flash loans nativamente
  supportsFlashswap = true;

  getCallData(step: SwapStep, route: Route): string {
    const { tokenIn, tokenOut, amountIn, amountOutMin, deadline, routerAddress } = step;

    if (!routerAddress) {
      throw new Error('Kyber Elastic Router address is required for encoding swap.');
    }

    const encodedData = KYBER_ELASTIC_ROUTER_INTERFACE.encodeFunctionData(
      'swap',
      [
        tokenIn,
        tokenOut,
        amountIn,
        amountOutMin || BigNumber.from(0),
        route.executorAddress, // recipient (el contrato del Executor)
        deadline || constants.MaxUint256,
      ]
    );

    return encodedData;
  }
}

// Función para decodificar un swap (útil para debugging o re-verificación)
export function decodeKyberElasticSwap(data: string): any {
  return KYBER_ELASTIC_ROUTER_INTERFACE.parseTransaction({ data });
}

