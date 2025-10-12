import { request, gql } from 'graphql-request';

const UNISWAP_V3_SUBGRAPH_URL = 'https://api.thegraph.com/subgraphs/name/uniswap/uniswap-v3';

export async function getUniswapV3Pools() {
  console.log("Fetching Uniswap V3 pools from subgraph...");
  const query = gql`
    {
      pools(first: 100, orderBy: totalValueLockedUSD, orderDirection: desc) {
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
        feeTier
        liquidity
        sqrtPrice
        token0Price
        token1Price
        totalValueLockedUSD
      }
    }
  `;
  try {
    const data: any = await request(UNISWAP_V3_SUBGRAPH_URL, query);
    return data.pools;
  } catch (error) {
    console.error("Error fetching Uniswap V3 pools:", error);
    return [];
  }
}

export async function getUniswapV3Prices() {
  console.log("Fetching Uniswap V3 prices from subgraph...");
  const query = gql`
    {
      tokens(first: 100, orderBy: totalValueLockedUSD, orderDirection: desc) {
        id
        symbol
        name
        derivedETH
        totalValueLockedUSD
      }
    }
  `;
  try {
    const data: any = await request(UNISWAP_V3_SUBGRAPH_URL, query);
    // Convertir a un formato de precios más útil, e.g., { 'TOKEN_SYMBOL': price_in_eth }
    const prices: { [key: string]: number } = {};
    data.tokens.forEach((token: any) => {
      prices[token.symbol] = parseFloat(token.derivedETH);
    });
    return prices;
  } catch (error) {
    console.error("Error fetching Uniswap V3 prices:", error);
    return {};
  }
}

