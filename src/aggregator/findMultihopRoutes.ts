import { FoundPool, PoolInfo, Token } from "./types";
import { findDirectRoutes } from "./findDirectRoutes";
import { resolveCoinAndFA } from "./findBestRoute";
import { TokenListAttributes } from "../models/TokenList";

export function findMultihopRoutes(
  pools: PoolInfo[],
  fromToken: Token,
  toToken: Token,
  tokenList?: TokenListAttributes[]
): FoundPool[][]{

  const fromVariants = [fromToken.coinAddress, fromToken.faAddress].filter(Boolean) as string[];
  const toVariants = [toToken.coinAddress, toToken.faAddress].filter(Boolean) as string[];

  const midTokens = new Set<string>();
  // Get from variants tokens
  for (const pool of pools) {
    for (const from of fromVariants) {
      if (pool.assets.some(a => a.address === from) && !pool.assets.some(a => toVariants.includes(a.address))) {
        pool.assets.forEach(a => {
          if (a.address !== from ) midTokens.add(a.address);
        });
      }
    }
  }
  const routes: FoundPool[][] = [];
  // now match if pool exists with mid and to token
  // Need to resolve fa and coin addresses again between mid tokens
  for (const mid of midTokens) {
    if (fromVariants.includes(mid) || toVariants.includes(mid)) continue;
    const midAsToken = resolveCoinAndFA(mid, tokenList);
    const firstHop = findDirectRoutes(pools, fromToken, midAsToken);

    const secondHop = findDirectRoutes(pools, midAsToken, toToken);

    for (const a of firstHop) {
      for (const b of secondHop) {
        // Ensure `a` and `b` are arrays (each representing a route with one hop)
        const poolIds = new Set([a.poolId, b.poolId]);
        if (poolIds.size === 2) {
          routes.push([{...a, fromToken, toToken: midAsToken }, {...b, fromToken: midAsToken, toToken }]);
        }
      }
    }
    
  }

  return routes;
}


