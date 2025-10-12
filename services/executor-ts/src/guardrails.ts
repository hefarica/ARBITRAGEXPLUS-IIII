import { BigNumber, ethers } from 'ethers';
import { Route, SwapStep } from './types';

export interface GuardrailConfig {
  slippageTolerance: number; // e.g., 0.005 for 0.5% (0.005 = 0.5%)
  maxGasPriceGwei: number; // e.g., 100 Gwei
  priceDeviationThreshold: number; // e.g., 0.01 for 1% (0.01 = 1%)
  deadlineSeconds: number; // e.g., 300 seconds from now
}

export interface ExecutionContext {
  route: Route;
  swapStep: SwapStep;
  currentGasPrice: BigNumber;
  pythPriceData?: { price: BigNumber; confidence: BigNumber; publishTime: number; expo: number }; // Datos de Pyth para el par de tokens, incluyendo expo
  blockTimestamp: number; // Timestamp del bloque actual
  getTokenDecimals: (tokenAddress: string) => Promise<number>; // Función para obtener los decimales de un token
}

export class Guardrails {
  private config: GuardrailConfig;

  constructor(config: GuardrailConfig) {
    this.config = config;
  }

  public async check(context: ExecutionContext): Promise<void> {
    const { route, swapStep, currentGasPrice, pythPriceData, blockTimestamp } = context;

    // 1. Check Gas Price
    this.checkGasPrice(currentGasPrice);

    // 2. Check Deadline
    this.checkDeadline(swapStep.deadline, blockTimestamp);

    // 3. Check Slippage (assuming amountOutMin is already calculated by optimizer with slippage)
    if (!swapStep.amountOutMin || swapStep.amountOutMin.isZero()) {
      throw new Error("Guardrail: amountOutMin is not set or is zero. Slippage protection is critical.");
    }

    // 4. Check Price Deviation (using Pyth if available)
    if (pythPriceData) {
      await this.checkPriceDeviation(route, swapStep, pythPriceData, context.getTokenDecimals);
    }

    console.log(`Guardrails passed for route ${route.id}, step ${swapStep.dex}.`);
  }

  private checkGasPrice(currentGasPrice: BigNumber): void {
    const maxGasPriceWei = ethers.utils.parseUnits(this.config.maxGasPriceGwei.toString(), 'gwei');
    if (currentGasPrice.gt(maxGasPriceWei)) {
      throw new Error(`Guardrail: Current gas price (${ethers.utils.formatUnits(currentGasPrice, 'gwei')} Gwei) exceeds max allowed (${this.config.maxGasPriceGwei} Gwei).`);
    }
  }

  private checkDeadline(deadline: BigNumber | undefined, blockTimestamp: number): void {
    if (deadline && deadline.lt(BigNumber.from(blockTimestamp))) {
      throw new Error(`Guardrail: Transaction deadline (${deadline.toString()}) is in the past (current: ${blockTimestamp}).`);
    }
    if (deadline && deadline.gt(BigNumber.from(blockTimestamp).add(this.config.deadlineSeconds * 2))) { 
      throw new Error(`Guardrail: Transaction deadline (${deadline.toString()}) is too far in the future.`);
    }
  }

  private async checkPriceDeviation(
    route: Route,
    swapStep: SwapStep,
    pythPriceData: { price: BigNumber; confidence: BigNumber; publishTime: number; expo: number },
    getTokenDecimals: (tokenAddress: string) => Promise<number>
  ): Promise<void> {
    if (!swapStep.amountIn || swapStep.amountIn.isZero() || !swapStep.amountOutMin || swapStep.amountOutMin.isZero()) {
      console.warn("Guardrail: Cannot perform price deviation check due to missing swap amounts.");
      return;
    }

    const tokenInDecimals = await getTokenDecimals(swapStep.tokenIn);
    const tokenOutDecimals = await getTokenDecimals(swapStep.tokenOut);

    // Convert amounts to a common base (e.g., 18 decimals) for comparison
    const amountInScaled = swapStep.amountIn.mul(BigNumber.from(10).pow(18 - tokenInDecimals));
    const amountOutMinScaled = swapStep.amountOutMin.mul(BigNumber.from(10).pow(18 - tokenOutDecimals));

    // Implied price from swap (amountOutMin / amountIn)
    // This represents the price of tokenIn in terms of tokenOut
    const impliedPrice = amountOutMinScaled.mul(BigNumber.from(10).pow(18)).div(amountInScaled);

    // Pyth price is typically price of base token in terms of quote token
    // We need to ensure the Pyth price matches the implied price's token order (tokenIn/tokenOut)
    // Pyth price is `price * 10^expo`
    const pythPriceScaled = pythPriceData.price.mul(BigNumber.from(10).pow(18 + pythPriceData.expo));

    const priceDifference = impliedPrice.sub(pythPriceScaled).abs();
    const deviation = priceDifference.mul(BigNumber.from(10).pow(18)).div(pythPriceScaled); // Deviation as a percentage (scaled to 18 decimals)

    const threshold = ethers.utils.parseUnits(this.config.priceDeviationThreshold.toString(), 18); // Convert threshold to BigNumber

    if (deviation.gt(threshold)) {
      throw new Error(
        `Guardrail: Price deviation (${ethers.utils.formatUnits(deviation, 18)}%) exceeds threshold (${this.config.priceDeviationThreshold}%). ` +
        `Implied: ${ethers.utils.formatUnits(impliedPrice, 18)}, Pyth: ${ethers.utils.formatUnits(pythPriceScaled, 18)}`
      );
    }
  }
}

