import { BigNumber } from 'ethers';

export interface SwapStep {
  dex: string; // e.g., 'uniswap-v2', 'uniswap-v3', 'aave', 'balancer-v2'
  tokenIn: string; // Address of token to swap from
  tokenOut: string; // Address of token to swap to
  amountIn: BigNumber; // Amount of tokenIn
  amountOutMin?: BigNumber; // Minimum amount of tokenOut expected (slippage protection)
  routerAddress: string; // Address of the DEX router/pool
  deadline?: BigNumber; // Transaction deadline
  // Specific to Uniswap V3
  fee?: number; // Fee tier for Uniswap V3 (e.g., 500, 3000, 10000)
  path?: string; // Encoded path for multi-hop Uniswap V3 swaps
  // Specific to Balancer V2
  poolId?: string; // Balancer pool ID
  swapKind?: number; // Balancer swap kind (0 for GIVEN_IN, 1 for GIVEN_OUT)
  // Specific to DODO
  dodoPairs?: string[]; // Array of DODO pool addresses
}

export interface FlashloanStep {
  protocol: string; // e.g., 'aave', 'balancer-v2'
  token: string; // Address of token to flashloan
  amount: BigNumber; // Amount of token to flashloan
  routerAddress: string; // Address of the flashloan provider (e.g., Aave Pool, Balancer Vault)
}

export interface Route {
  id: string; // Unique ID for the route
  chain: string; // Chain name (e.g., 'ethereum', 'polygon')
  executorAddress: string; // Address of the Executor smart contract
  flashloan?: FlashloanStep; // Optional flashloan step
  steps: SwapStep[]; // Array of swap steps
  expectedProfit: BigNumber; // Expected profit from the route
  profitToken: string; // Address of the token in which profit is expected
  gasEstimate: BigNumber; // Estimated gas for the transaction
}

export interface ExecutionResult {
  transactionHash: string;
  profit: BigNumber;
  gasUsed: BigNumber;
  details?: any; // Additional details about the execution
}

export interface ExecutionError {
  type: string; // e.g., 'TransactionFailed', 'GuardrailViolation', 'PythPriceError'
  message: string;
  details?: any; // Additional error details
}

