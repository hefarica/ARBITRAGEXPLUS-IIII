import { ethers, BigNumber } from 'ethers';
import { PriceServiceConnection } from '@pythnetwork/price-service-client';

export interface PythConfig {
  priceServiceUrl: string; // URL del servicio de precios de Pyth (e.g., 'https://hermes.pyth.network')
  evmChainId: number; // Chain ID de la cadena EVM (e.g., 1 for Ethereum, 137 for Polygon)
  priceFeedIds: { [assetSymbol: string]: string }; // Mapeo de símbolo de activo a ID de feed de precios de Pyth
}

export class PythOracle {
  private connection: PriceServiceConnection;
  private evmChainId: number;
  private priceFeedIds: { [assetSymbol: string]: string };

  constructor(config: PythConfig) {
    this.connection = new PriceServiceConnection(config.priceServiceUrl);
    this.evmChainId = config.evmChainId;
    this.priceFeedIds = config.priceFeedIds;
  }

  /**
   * Obtiene el precio más reciente de Pyth para un símbolo de activo dado.
   * @param assetSymbol El símbolo del activo (e.g., 'ETH/USD').
   * @returns Un objeto con el precio, la confianza, el tiempo de publicación y el exponente (expo).
   */
  public async getPrice(assetSymbol: string): Promise<{ price: BigNumber; confidence: BigNumber; publishTime: number; expo: number }> {
    const priceFeedId = this.priceFeedIds[assetSymbol];
    if (!priceFeedId) {
      throw new Error(`PythOracle: Price feed ID not found for asset: ${assetSymbol}`);
    }

    const priceFeeds = await this.connection.getLatestPriceFeeds([priceFeedId]);
    if (!priceFeeds || priceFeeds.length === 0) {
      throw new Error(`PythOracle: No price feeds found for ID: ${priceFeedId}`);
    }

    const priceFeed = priceFeeds[0];
    const price = priceFeed.getPriceNoOlderThan(60);

    if (!price) {
      throw new Error(`PythOracle: No valid price found for ${assetSymbol} within the last 60 seconds.`);
    }

    // El precio de Pyth ya viene con un exponente. Lo pasamos directamente.
    // La conversión a BigNumber se hace para el valor del precio y la confianza.
    return {
      price: BigNumber.from(price.price),
      confidence: BigNumber.from(price.conf),
      publishTime: price.publishTime,
      expo: price.expo, // Incluir el exponente de Pyth
    };
  }

  /**
   * Mapea un símbolo de activo a su ID de feed de precios de Pyth.
   * Este método ahora usa el `priceFeedIds` proporcionado en la configuración.
   * @param assetSymbol El símbolo del activo (e.g., 'ETH/USD').
   * @returns El ID del feed de precios de Pyth.
   */
  private getPriceFeedId(assetSymbol: string): string | undefined {
    return this.priceFeedIds[assetSymbol];
  }
}

