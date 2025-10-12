import { Interface } from 'ethers/lib/utils';
import { BigNumber, constants } from 'ethers';
import { FlashloanStep, Route } from '../types';
import { DexAdapter } from './index';

// ABI simplificado para el Pool de Aave V3
const AAVE_POOL_ABI = [
  'function flashLoan(address receiver, address[] calldata assets, uint256[] calldata amounts, uint256[] calldata modes, address onBehalfOf, bytes calldata params, uint16 referralCode) payable',
];

const AAVE_POOL_INTERFACE = new Interface(AAVE_POOL_ABI);

export class AaveAdapter implements DexAdapter {
  name = "aave";
  supportsFlashloan = true;
  supportsFlashswap = false; // Aave V3 no soporta flash swaps directamente, solo flash loans

  getCallData(step: FlashloanStep, route: Route): string {
    const { token, amount, routerAddress } = step;

    if (!routerAddress) {
      throw new Error('Aave Pool address is required for encoding flashloan.');
    }

    const encodedData = AAVE_POOL_INTERFACE.encodeFunctionData(
      'flashLoan',
      [
        route.executorAddress, // receiver (el contrato del Executor)
        [token], // assets
        [amount], // amounts
        [0], // modes (0 = estable, 1 = variable, para flashloan suele ser 0)
        route.executorAddress, // onBehalfOf
        constants.HashZero, // params (placeholder, la lógica de arbitraje real iría aquí)
        0, // referralCode
      ]
    );

    return encodedData;
  }
}

// Función para decodificar un flashloan (útil para debugging o re-verificación)
export function decodeAaveFlashloan(data: string): any {
  return AAVE_POOL_INTERFACE.parseTransaction({ data });
}

