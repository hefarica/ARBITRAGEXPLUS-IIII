import { Interface } from 'ethers/lib/utils';
import { BigNumber, constants } from 'ethers';
import { SwapStep, Route } from '../types';
import { DexAdapter } from './index';

// ABI simplificado para el DODO Zoo (o DODO V2)
const DODO_ZOO_ABI = [
  'function swapV2(address fromToken, address toToken, uint256 fromAmount, uint256 minReturnAmount, address[] calldata dodoPairs, bytes calldata data) payable returns (uint256)',
  'function dodoSwapV2(address fromToken, address toToken, uint256 fromAmount, uint256 minReturnAmount, address[] calldata dodoPairs, bytes calldata data) payable returns (uint256)',
];

const DODO_ZOO_INTERFACE = new Interface(DODO_ZOO_ABI);

export class DodoAdapter implements DexAdapter {
  name = "dodo";
  supportsFlashloan = false; // DODO no soporta flash loans de forma nativa en su router principal
  supportsFlashswap = true;

  getCallData(step: SwapStep, route: Route): string {
    const { tokenIn, tokenOut, amountIn, amountOutMin, routerAddress, dodoPairs } = step;

    if (!routerAddress) {
      throw new Error('DODO Router address is required for encoding swap.');
    }
    if (!dodoPairs || dodoPairs.length === 0) {
      throw new Error('DODO Pairs are required for encoding swap.');
    }

    const encodedData = DODO_ZOO_INTERFACE.encodeFunctionData(
      'dodoSwapV2',
      [
        tokenIn,
        tokenOut,
        amountIn,
        amountOutMin || BigNumber.from(0),
        dodoPairs, // Array de direcciones de DODO pools/pairs
        constants.HashZero, // data (bytes para callbacks o parámetros adicionales)
      ]
    );

    return encodedData;
  }
}

// Función para decodificar un swap (útil para debugging o re-verificación)
export function decodeDODOSwap(data: string): any {
  return DODO_ZOO_INTERFACE.parseTransaction({ data });
}

