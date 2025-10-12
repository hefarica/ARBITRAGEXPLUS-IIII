import { Interface } from 'ethers/lib/utils';
import { BigNumber, constants } from 'ethers';
import { SwapStep, FlashloanStep, Route } from '../types';
import { DexAdapter } from './index';

// ABI simplificado para el Vault de Balancer V2
const BALANCER_VAULT_ABI = [
  'function flashLoan(address recipient, address[] memory tokens, uint256[] memory amounts, bytes memory userData) external',
  'function swap(tuple(bytes32 poolId, uint256 kind, address assetIn, address assetOut, uint256 amount, bytes userData) singleSwap, tuple(address sender, bool fromInternalBalance, address recipient, bool toInternalBalance) funds, uint256 limit, uint256 deadline) payable returns (uint256 amountOut)',
];

const BALANCER_VAULT_INTERFACE = new Interface(BALANCER_VAULT_ABI);

export class BalancerV2Adapter implements DexAdapter {
  name = "balancerv2";
  supportsFlashloan = true;
  supportsFlashswap = true; // Balancer V2 soporta swaps que pueden ser parte de un flashloan

  getCallData(step: SwapStep | FlashloanStep, route: Route): string {
    if ('tokenIn' in step) {
      // Es un SwapStep
      const { tokenIn, tokenOut, amountIn, amountOutMin, deadline, routerAddress, poolId, swapKind } = step as SwapStep;

      if (!routerAddress) {
        throw new Error('Balancer Vault address is required for encoding swap.');
      }
      if (!poolId) {
        throw new Error('Balancer Pool ID is required for encoding swap.');
      }
      if (swapKind === undefined) {
        throw new Error('Balancer Swap Kind (GIVEN_IN or GIVEN_OUT) is required for encoding swap.');
      }

      const singleSwap = {
        poolId: poolId,
        kind: swapKind, // 0 for GIVEN_IN, 1 for GIVEN_OUT
        assetIn: tokenIn,
        assetOut: tokenOut,
        amount: amountIn, // amountIn para GIVEN_IN, amountOut para GIVEN_OUT
        userData: '0x', // No userData específico para swaps simples
      };

      const funds = {
        sender: route.executorAddress,
        fromInternalBalance: false,
        recipient: route.executorAddress,
        toInternalBalance: false,
      };

      const encodedData = BALANCER_VAULT_INTERFACE.encodeFunctionData(
        'swap',
        [
          singleSwap,
          funds,
          amountOutMin || BigNumber.from(0), // limit (amountOutMin o amountInMax)
          deadline || constants.MaxUint256,
        ]
      );

      return encodedData;
    } else if ('token' in step) {
      // Es un FlashloanStep
      const { token, amount, routerAddress } = step as FlashloanStep;

      if (!routerAddress) {
        throw new Error('Balancer Vault address is required for encoding flashloan.');
      }

      const encodedData = BALANCER_VAULT_INTERFACE.encodeFunctionData(
        'flashLoan',
        [
          route.executorAddress, // recipient (el contrato del Executor)
          [token], // tokens
          [amount], // amounts
          constants.HashZero, // userData (placeholder, la lógica de arbitraje real iría aquí)
        ]
      );

      return encodedData;
    } else {
      throw new Error('Invalid step type for Balancer V2 Adapter.');
    }
  }
}

// Función para decodificar (útil para debugging o re-verificación)
export function decodeBalancerCall(data: string): any {
  return BALANCER_VAULT_INTERFACE.parseTransaction({ data });
}

