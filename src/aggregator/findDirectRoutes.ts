import { Asset, FoundPool, PoolInfo, Token } from "./types";

function matchesToken(asset: Asset, tokenFA?: string, tokenCoin?: string) {
  return asset.address === tokenFA || asset.address === tokenCoin;
}

export function findDirectRoutes(
  pools: PoolInfo[],
  fromToken: Token,
  toToken: Token,
): FoundPool[] {

  const directRoutes: FoundPool[] = [];
  for (const pool of pools) {
    const hasFrom = pool.assets.some((a) =>
      matchesToken(a, fromToken.faAddress, fromToken.coinAddress)
    );
    const hasTo = pool.assets.some((a) =>
      matchesToken(a, toToken.faAddress, toToken.coinAddress)
    );

    if (hasFrom && hasTo) {
      directRoutes.push({...pool, fromToken, toToken});
    }
  }
  return directRoutes;
}
