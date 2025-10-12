import { ethers, Wallet, BigNumber, Contract } from 'ethers';
import { config } from 'dotenv';
import { Guardrails, GuardrailConfig, ExecutionContext } from './guardrails';
import { PythOracle, PythConfig } from './pyth';
import { SheetsLogger } from './sheetsLogger';
import { Route, SwapStep, FlashloanStep, ExecutionResult, ExecutionError } from './types';
import { getAdapter } from './dexAdapters';
import { executeFlashLoanSwap, simulateFlashLoanSwap, calculateSlippage } from './flash_orchestrator';
import WebSocket from 'ws';
import * as Sentry from "@sentry/node";
import http from "http";
import { register, execCommandsReceived, transactionsSent, transactionExecutionErrors, transactionExecutionDuration } from "./metrics";

config(); // Load environment variables

// --- Configuration from Environment Variables ---
const PRIVATE_KEY = process.env.PRIVATE_KEY as string;
const RPC_URL = process.env.RPC_URL as string;
const EXECUTOR_CONTRACT_ADDRESS = process.env.EXECUTOR_CONTRACT_ADDRESS as string;
const SPREADSHEET_ID = process.env.SPREADSHEET_ID as string;
const BACKEND_URL = process.env.BACKEND_URL as string;
const API_KEY = process.env.API_KEY as string;

// Guardrail Configuration
const GUARDRAIL_CONFIG: GuardrailConfig = {
  slippageTolerance: parseFloat(process.env.GUARDRAIL_SLIPPAGE_TOLENCE || '0.005'), // 0.5%
  maxGasPriceGwei: parseFloat(process.env.GUARDRAIL_MAX_GAS_PRICE_GWEI || '100'),
  priceDeviationThreshold: parseFloat(process.env.GUARDRAIL_PRICE_DEVIATION_THRESHOLD || '0.01'), // 1%
  deadlineSeconds: parseInt(process.env.GUARDRAIL_DEADLINE_SECONDS || '300', 10), // 300 seconds
};

// Pyth Configuration
const PYTH_CONFIG: PythConfig = {
  priceServiceUrl: process.env.PYTH_PRICE_SERVICE_URL || 'https://hermes.pyth.network',
  evmChainId: parseInt(process.env.PYTH_EVM_CHAIN_ID || '1', 10), // Default to Ethereum
  priceFeedIds: JSON.parse(process.env.PYTH_PRICE_FEED_IDS || '{}'), // Mapeo de símbolo a ID de Pyth
};

if (!PRIVATE_KEY || !RPC_URL || !EXECUTOR_CONTRACT_ADDRESS || !SPREADSHEET_ID || !BACKEND_URL || !API_KEY) {
  console.error('Missing one or more environment variables. Please check your .env file.');
  process.exit(1);
}

// Initialize Sentry
if (process.env.SENTRY_DSN) {
  Sentry.init({
    dsn: process.env.SENTRY_DSN,
    environment: process.env.ENVIRONMENT || "development",
    tracesSampleRate: 1.0,
    integrations: [
      new Sentry.Integrations.Http({ tracing: true }),
      new Sentry.Integrations.Undici(),
    ],
  });
  console.log("[executor-ts] Sentry initialized.");
} else {
  console.warn("[executor-ts] Sentry DSN not provided. Sentry will not be initialized.");
}

const provider = new ethers.providers.JsonRpcProvider(RPC_URL);
const wallet = new Wallet(PRIVATE_KEY, provider);

const guardrails = new Guardrails(GUARDRAIL_CONFIG);
const pythOracle = new PythOracle(PYTH_CONFIG);
const sheetsLogger = new SheetsLogger(SPREADSHEET_ID, BACKEND_URL, API_KEY);

// --- Executor Contract ABI (simplified for execution) ---
const EXECUTOR_ABI = [
  'function executeFlashloan(address loanToken, uint256 loanAmount, address target, bytes calldata data) external',
  'function executeSwap(address target, bytes calldata data) external',
];
const executorContract = new ethers.Contract(EXECUTOR_CONTRACT_ADDRESS, EXECUTOR_ABI, wallet);

// --- Helper para obtener los decimales de un token ERC20 ---
const ERC20_ABI = [
  'function decimals() view returns (uint8)',
];

const tokenDecimalsCache: { [address: string]: number } = {};

async function getTokenDecimals(tokenAddress: string): Promise<number> {
  if (tokenDecimalsCache[tokenAddress] !== undefined) {
    return tokenDecimalsCache[tokenAddress];
  }
  try {
    const tokenContract = new Contract(tokenAddress, ERC20_ABI, provider);
    const decimals = await tokenContract.decimals();
    tokenDecimalsCache[tokenAddress] = decimals;
    return decimals;
  } catch (error) {
    console.error(`Error fetching decimals for token ${tokenAddress}:`, error);
    // Fallback a 18 decimales si no se pueden obtener
    return 18;
  }
}

// --- Main Execution Logic ---
export async function executeRoute(route: Route): Promise<ExecutionResult | null> {
  console.log(`Attempting to execute route: ${route.id} on chain ${route.chain}`);

  let executionResult: ExecutionResult | null = null;
  let executionError: ExecutionError | null = null;
  const transactionStartTime = process.hrtime.bigint();

  try {
    // 1. Fetch current gas price and block timestamp for guardrails
    const currentGasPrice = await provider.getGasPrice();
    const block = await provider.getBlock('latest');
    const blockTimestamp = block.timestamp;

    // 2. Prepare transaction data for each step
    const callDatas: string[] = [];
    for (const step of route.steps) {
      // Fetch Pyth price data if needed for guardrails
      let pythPriceData = undefined;
      if (step.tokenIn && step.tokenOut) {
        try {
          // Determinar el símbolo del activo para Pyth. Esto debe ser configurable.
          // Por ejemplo, si tokenIn es WETH y tokenOut es USDC, el símbolo podría ser 'ETH/USD'.
          // Se necesita un mapeo de pares de tokens a símbolos de Pyth.
          const assetSymbol = `${step.tokenIn}-${step.tokenOut}`; // Placeholder, debe ser un mapeo real
          if (PYTH_CONFIG.priceFeedIds[assetSymbol]) {
            pythPriceData = await pythOracle.getPrice(assetSymbol);
          } else {
            console.warn(`No Pyth price feed ID configured for asset pair: ${assetSymbol}`);
          }
        } catch (pythErr) {
          console.warn(`Could not fetch Pyth price for ${step.tokenIn}/${step.tokenOut}:`, pythErr);
        }
      }

      const context: ExecutionContext = {
        route,
        swapStep: step,
        currentGasPrice,
        pythPriceData,
        blockTimestamp,
        getTokenDecimals, // Pasar la función para obtener decimales
      };

      // Apply Guardrails before encoding swap data
      await guardrails.check(context);

      const adapter = getAdapter(step.dex);
      if (!adapter) {
        throw new Error(`Unsupported DEX adapter: ${step.dex}`);
      }
      callDatas.push(adapter.getCallData(step, route));
    }

    // 3. Construct the final transaction
    let tx;
    let actualAmountOut: ethers.BigNumber = ethers.BigNumber.from(0); // Inicializar con un valor predeterminado

    // Simulación (dry-run) antes de la ejecución real
    if (process.env.ENABLE_DRY_RUN === 'true') {
      console.log('Performing dry-run simulation...');
      const dummyFlashLoanSwapParams = {
        amount: route.flashloan?.amount || ethers.BigNumber.from(0),
        tokenIn: route.flashloan?.token || '',
        tokenOut: route.steps[route.steps.length - 1]?.tokenOut || '',
        path: route.steps.map(step => step.tokenIn).filter((v, i, a) => a.indexOf(v) === i) as string[], // Ejemplo de path
        targetDEX: route.steps[0]?.dex || '',
      };
      await simulateFlashLoanSwap(dummyFlashLoanSwapParams);
      console.log('Dry-run simulation completed.');
    }

    if (route.flashloan) {
      const flashloanStep: FlashloanStep = route.flashloan;
      const flashLoanSwapParams = {
        amount: flashloanStep.amount,
        tokenIn: flashloanStep.token,
        tokenOut: route.steps[route.steps.length - 1]?.tokenOut || '', // Asumimos el último token de la ruta
        path: route.steps.map(step => step.tokenIn).filter((v, i, a) => a.indexOf(v) === i) as string[],
        targetDEX: flashloanStep.protocol,
      };
      const executionResult = await executeFlashLoanSwap(flashLoanSwapParams);
      tx = executionResult.transactionHash; // Asumimos que devuelve el hash de la transacción
      actualAmountOut = executionResult.profit; // Asumimos que el profit es el monto de salida para slippage
    } else {
      const aggregatedCallData = ethers.utils.defaultAbiCoder.encode(['bytes[]'], [callDatas]);
      tx = await executorContract.executeSwap(
        EXECUTOR_CONTRACT_ADDRESS, 
        aggregatedCallData
      );
      // Para el cálculo de slippage, necesitaríamos el monto esperado y el monto real de salida.
      // Esto es un placeholder, en un escenario real se obtendría del evento del contrato o de la simulación.
      actualAmountOut = route.expectedProfit; // Placeholder
    }

    console.log(`Transaction sent: ${tx.hash || tx}`);
    const receipt = await (tx.wait ? tx.wait() : provider.waitForTransaction(tx)); // Manejar si tx es solo el hash
    console.log(`Transaction confirmed in block ${receipt.blockNumber}`);

    // 4. Calculate profit and gas used
    const profit = route.expectedProfit; // Simplified: assuming expected profit is actual profit
    const gasUsed = BigNumber.from(receipt.gasUsed);

    // Calcular slippage (placeholder, requiere montos reales de entrada/salida)
    const expectedAmountOut = route.expectedProfit; // Esto debería ser el monto esperado de salida del último paso
    const slippage = calculateSlippage(expectedAmountOut, actualAmountOut);
    console.log(`Slippage: ${slippage * 100}%`);

    // 4. Calculate profit and gas used
    const profit = route.expectedProfit; // Simplified: assuming expected profit is actual profit
    const gasUsed = BigNumber.from(receipt.gasUsed);

    executionResult = {
      transactionHash: receipt.transactionHash,
      profit,
      gasUsed,
      details: receipt,
    };

    await sheetsLogger.logExecution(route, executionResult);
    transactionsSent.inc();
    return executionResult;

  } catch (error: any) {
    console.error(`Error executing route ${route.id}:`, error);
    executionError = {
      type: error.name || 'UnknownError',
      message: error.message || 'An unknown error occurred during execution.',
      details: error.stack || error.toString(),
    };
    await sheetsLogger.logError(route, executionError);
    transactionExecutionErrors.inc();
    return null;
  } finally {
    const duration = Number(process.hrtime.bigint() - transactionStartTime) / 1_000_000_000;
    transactionExecutionDuration.observe(duration);
  }
}

// ============================================================================
// WEBSOCKET Y SERVIDOR DE MÉTRICAS
// ============================================================================

const metricsPort = Number(process.env.METRICS_PORT || 9092);
const tsMotorWsUrl = process.env.TS_MOTOR_WS_URL || 'ws://localhost:7071';
const ws = new WebSocket(tsMotorWsUrl);

ws.on('open', () => {
  console.log(`Connected to ts-motor at ${tsMotorWsUrl}`);
});

ws.on('message', async (raw) => {
  try {
    const m = JSON.parse(String(raw));
    if (m.type === 'execute') {
      execCommandsReceived.inc();
      // Asumiendo que m.data es un objeto Route
      const route: Route = m.data;
      await executeRoute(route);
    }
  } catch (error: any) {
    console.error('Error parsing message from ts-motor:', error);
    Sentry.captureException(error);
    sheetsLogger.logError({ id: 'N/A', chain: 'N/A', executorAddress: 'N/A', steps: [], expectedProfit: BigNumber.from(0), profitToken: 'N/A', gasEstimate: BigNumber.from(0) }, {
      type: error.name || 'UnknownError',
      message: error.message || 'Unknown message parsing error',
      details: error.stack || error.toString(),
    });
  }
});

ws.on('error', (error) => {
  console.error('ts-motor WebSocket error:', error);
  Sentry.captureException(error);
  sheetsLogger.logError({ id: 'N/A', chain: 'N/A', executorAddress: 'N/A', steps: [], expectedProfit: BigNumber.from(0), profitToken: 'N/A', gasEstimate: BigNumber.from(0) }, {
    type: error.name || 'UnknownError',
    message: error.message || 'Unknown WebSocket error',
    details: error.stack || error.toString(),
  });
});

ws.on('close', () => {
  console.log(`Disconnected from ts-motor at ${tsMotorWsUrl}`);
  // Implementar lógica de reconexión si es necesario
});

// Servidor HTTP para exponer métricas de Prometheus
const metricsServer = http.createServer(async (req, res) => {
  if (req.url === "/metrics") {
    res.setHeader("Content-Type", register.contentType);
    res.end(await register.metrics());
  } else {
    res.writeHead(404).end("Not Found");
  }
});

metricsServer.listen(metricsPort, () => {
  console.log(`[executor-ts] Prometheus metrics exposed on http://localhost:${metricsPort}/metrics`);
});

console.log('Executor service started, waiting for commands from ts-motor...');

