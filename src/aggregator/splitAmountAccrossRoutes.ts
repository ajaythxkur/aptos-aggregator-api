import { simulateRoute } from "./simulateRoute";
import { FoundPool, Route } from "./types";
export function splitAmountAcrossRoutes(
  routes: FoundPool[][],
  totalAmountIn: number,
): Route[][] {
  // Ensures the pool has at least 30% of the total input amount in reserve for that token.
  // const filteredRoutes = routes.filter(route => {
  //   const firstPool = route[0];
  //   const fromAsset = firstPool.assets.find(a => firstPool.fromToken.coinAddress === a.address || firstPool.fromToken.faAddress === a.address);
  //   return fromAsset && fromAsset.reserves >= totalAmountIn * 0.3;
  // });

  const scoredRoutes = routes.map(foundPools => {
    const [routes, pools] = simulateRoute(foundPools, 1000);
    const output = routes.reduce((curr, acc) => curr + acc.amountOut, 0)
    return { routes, pools, outputPerUnit: output / 1000 };
  }).sort((a, b) => b.outputPerUnit - a.outputPerUnit);
  const result: Route[][] = [];

  let remaining = totalAmountIn;

  for (const { pools } of scoredRoutes) {
      const firstPool = pools[0];
      const fromAsset = firstPool.assets.find(a => a.address === firstPool.fromToken.coinAddress || a.address === firstPool.fromToken.faAddress);
      if (!fromAsset) continue;
      // const maxInput = fromAsset.reserves * 0.3;
      // const input = Math.min(remaining, maxInput);
      const [routes] = simulateRoute(pools, remaining);
      const output = routes.reduce((curr, acc) => curr + acc.amountOut, 0)
      if (output > 0) {
        result.push(routes);
        remaining -= remaining;
      }
      if (remaining <= 0) break;
  }

  return result;
}
