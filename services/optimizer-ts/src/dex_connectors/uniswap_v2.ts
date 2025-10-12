import { request, gql } from 'graphql-request';

const UNISWAP_V2_SUBGRAPH_URL = 'https://api.thegraph.com/subgraphs/name/uniswap/uniswap-v2';

export async function getUniswapV2Pools() {
  console.log("Fetching Uniswap V2 pools from subgraph...");
  const query = gql`
    {
      pairs(first: 100, orderBy: trackedReserveETH, orderDirection: desc) {
        id
        token0 {
          id
          symbol
          name
        }
        token1 {
          id
          symbol
          name
        }
        reserve0
        reserve1
        token0Price
        token1Price
        volumeUSD
      }
    }
  `;
  try {
    const data: any = await request(UNISWAP_V2_SUBGRAPH_URL, query);
    return data.pairs;
  } catch (error) {
    console.error("Error fetching Uniswap V2 pools:", error);
    return [];
  }
}

export async function getUniswapV2Prices() {
  console.log("Fetching Uniswap V2 prices from subgraph...");
  const query = gql`
    {
      tokens(first: 100, orderBy: tradeVolumeUSD, orderDirection: desc) {
        id
        symbol
        name
        derivedETH
        tradeVolumeUSD
      }
    }
  `;
  try {
    const data: any = await request(UNISWAP_V2_SUBGRAPH_URL, query);
    // Convertir a un formato de precios más útil, e.g., { 'TOKEN_SYMBOL': price_in_eth }
    const prices: { [key: string]: number } = {};
    data.tokens.forEach((token: any) => {
      prices[token.symbol] = parseFloat(token.derivedETH);
    });
    return prices;
  } catch (error) {
    console.error("Error fetching Uniswap V2 prices:", error);
    return {};
  }
}

