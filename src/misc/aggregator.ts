// import { d } from "@pontem/liquidswap-sdk/dist/tsc/utils";
// import { liquidswap } from "../dexes/liquidswap";
// import { thalaswapV1 } from "../dexes/thalaswap_v1";
// import { thalaswapV2 } from "../dexes/thalaswap_v2";
// import { exampleTokens } from "./examples";
// import { pow_10 } from "./utils";
// import { fp64ToFloat, scaleDown } from "./thala-math-utils";
// import { simulateRoute } from "../aggregator/simulateRoute";
// export type Asset = {
//     address: string;
//     reserves: number;
//     weight?: number; // for thalaswap
//     rates?: number
// }
// export type Source = "thalaswap_v2" | "liquidswap" | "thalaswap_v1";

// export type PoolInfo = {
//     poolId: string;
//     poolType: string | number;
//     assets: Array<Asset>
//     swapFee: number;
//     extraFee: number | null;
//     source: Source;
//     ts: number; // This is the last fetch timestamp
//     amp_factor?: string;
// }

// interface PoolWithOutputAmount extends PoolInfo {
//     amountIn: number;
//     amountOut: number
// }
// function isFAAddress(str: string): boolean {
//     // A simple heuristic: FA addresses usually don't contain '::'
//     return !str.includes("::");
// }

// export async function findBestRoute(
//     amount: number,
//     fromToken: string,
//     toToken: string,
//     sources: Source[],
//     fromDecimals: number,
//     toDecimals: number,
// ) {
//     let allPools: Array<PoolInfo> = [];
//     const fromTokenFA = isFAAddress(fromToken)
//         ? fromToken
//         : exampleTokens.find(t => t.address === fromToken)?.fa_address;

//     const toTokenFA = isFAAddress(toToken)
//         ? toToken
//         : exampleTokens.find(t => t.address === toToken)?.fa_address;

//     const fromTokenCoin = !isFAAddress(fromToken)
//         ? fromToken
//         : exampleTokens.find(t => t.fa_address === toToken)?.address;

//     const toTokenCoin = !isFAAddress(toToken)
//         ? toToken
//         : exampleTokens.find(t => t.fa_address === toToken)?.address;

//     if (sources.includes("liquidswap") && fromTokenCoin && toTokenCoin) {
//         const liquidswapPools = await liquidswap.fetchMatchingPool(fromTokenCoin, toTokenCoin);
//         if (liquidswapPools) allPools = [...allPools, ...liquidswapPools];
//     }
//     if (sources.includes("thalaswap_v2") && fromTokenFA && toTokenFA) {
//         const thalaswapV2Pools = await thalaswapV2.fetchMatchingPool(fromTokenFA, toTokenFA);
//         if(thalaswapV2Pools) allPools = [...allPools, ...thalaswapV2Pools];
//     }
//     if (sources.includes("thalaswap_v1") && fromTokenCoin && toTokenCoin) {
//         const thalaswapV1Pools = await thalaswapV1.fetchMatchingPool(fromTokenCoin, toTokenCoin);
//         if(thalaswapV1Pools) allPools = [...allPools, ...thalaswapV1Pools];
//     }


//     // Todo and check: Pool with stable matters
//     // const fromTokenMeta = exampleTokens.find(t => t.address === fromToken || t.fa_address === fromToken);
//     // const toTokenMeta = exampleTokens.find(t => t.address === toToken || t.fa_address === toToken);

//     // const expectStable = fromTokenMeta?.curve === "stable" || toTokenMeta?.curve === "stable";
//     // const sortedPools = getPoolsWithOutputAmount(
//     //     allPools,
//     //     amount,
//     //     fromDecimals,
//     //     toDecimals,
//     //     fromTokenCoin,
//     //     toTokenCoin,
//     //     fromTokenFA,
//     //     toTokenFA,
//     // )
//     // return sortedPools;
//     return simulateRoute(allPools, amount, {
//         fromDecimals,
//         fromTokenCoin,
//         fromTokenFA,
//         toDecimals,
//         toTokenCoin,
//         toTokenFA
//     })
// }

// function getPoolsWithOutputAmount(pools: PoolInfo[], amountIn: number, fromDecimals: number, toDecimals: number, fromTokenCoin?: string, toTokenCoin?: string, fromTokenFA?: string, toTokenFA?: string): Array<PoolWithOutputAmount> {
//     if (!pools || pools.length === 0) return [];

//     const scoredPools = pools.map(pool => {
//         const fromCoin = pool.assets.find((value) => value.address === fromTokenCoin);
//         const toCoin = pool.assets.find((value) => value.address === toTokenCoin);
//         const fromFA = pool.assets.find((value) => value.address === fromTokenFA);
//         const toFA = pool.assets.find((value) => value.address === toTokenFA);
//         let amountOut = 0;
//         if(pool.source === "liquidswap") {
//             if(Number(fromCoin?.reserves) > 0 && Number(toCoin?.reserves) > 0){
//                 const out = liquidswap.getAmountOut(
//                     pool.poolType.toString(),
//                     Number(fromCoin?.reserves),
//                     Number(toCoin?.reserves),
//                     fromDecimals,
//                     toDecimals,
//                     pool.swapFee,
//                     amountIn
//                 )
//                 amountOut = out.trunc().toNumber()
//             }
//         }
//         if(pool.source === "thalaswap_v2") {
//             if(Number(fromFA?.reserves) > 0 &&  Number(toFA?.reserves) > 0){
//                 let rates: number[] = [];
//                 if(fromFA?.rates && toFA?.rates) {
//                     rates = [fromFA.rates, toFA.rates]
//                 }
//                 const out = thalaswapV2.getAmountOut(
//                     pool.poolType.toString(),
//                     Number(fromFA?.reserves),
//                     Number(toFA?.reserves),
//                     pool.swapFee,
//                     amountIn / pow_10(fromDecimals),
//                     fromFA?.weight ?? 0,
//                     toFA?.weight ?? 0,
//                     pool.amp_factor,
//                     rates
//                 )
//                 const newOut = out.toNumber() * pow_10(toDecimals);
//                 amountOut = d(newOut).trunc().toNumber()
//             }
//         }
//         if(pool.source === "thalaswap_v1") {
//             if(Number(fromCoin?.reserves) > 0 &&  Number(toCoin?.reserves) > 0){
//                 let rates: number[] = [];
//                 if(fromCoin?.rates && toCoin?.rates) {
//                     rates = [fromCoin.rates, toCoin.rates]
//                 }
//                 const out = thalaswapV1.getAmountOut(
//                     pool.poolType.toString(),
//                     Number(fromCoin?.reserves),
//                     Number(toCoin?.reserves),
//                     pool.swapFee,
//                     amountIn / pow_10(fromDecimals),
//                     fromCoin?.weight ?? 0,
//                     toCoin?.weight ?? 0,
//                     pool.amp_factor,
//                     rates
//                 )
//                 const newOut = out.toNumber() * pow_10(toDecimals);
//                 amountOut = d(newOut).trunc().toNumber()
//             }
//         }
//         return {
//             ...pool,
//             amountIn,
//             amountOut
//         }
      
//     });

//     scoredPools.sort((a, b) => b.amountOut - a.amountOut);
//     return scoredPools;
// }

// export const aggregator = {
//     findBestRoute
// }
