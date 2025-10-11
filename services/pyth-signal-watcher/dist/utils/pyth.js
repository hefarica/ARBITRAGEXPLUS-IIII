import { PriceServiceConnection } from '@pythnetwork/price-service-client';
const PYTH_HERMES_ENDPOINT = process.env.PYTH_HERMES_HTTP_ENDPOINT || 'https://hermes.pyth.network';
const connection = new PriceServiceConnection(PYTH_HERMES_ENDPOINT, {
    priceFeedRequestConfig: {
        binary: true, // Use binary format for price updates
    },
});
export async function getPythRefPrice(feedId) {
    const priceFeeds = await connection.getLatestPriceFeeds([feedId]);
    if (!priceFeeds || priceFeeds.length === 0) {
        throw new Error(`No price feed found for ID: ${feedId}`);
    }
    const price = priceFeeds[0].getPriceNoOlderThan(60); // 60 seconds
    if (!price) {
        throw new Error(`Price feed is too old for ID: ${feedId}`);
    }
    // Pyth prices are typically in a fixed-point format, need to convert to float
    // The price object contains price and expo, where actualPrice = price * (10^expo)
    return parseFloat(price.price) * Math.pow(10, price.expo);
}
