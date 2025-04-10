import { liquidswap } from "../dexes/liquidswap";
import { thalaswapV2 } from "../dexes/thalaswap_v2";
import { exampleTokens } from "./examples";
export type Asset = {
    address: string;
    reserves: number;
    weight: number | null; // for thalaswap
}
export type Source = "thalaswap_v2" | "liquidswap";

export type PoolInfo = {
    poolId: string;
    poolType: string | number;
    assets: Array<Asset>
    swapFee: number;
    extraFee: number | null;
    source: Source;
    ts: number; // This is the last fetch timestamp
    amp_factor?: string
}

interface PoolWithOutputAmount extends PoolInfo {
    amountIn: number;
    amountOut: number
}
function isFAAddress(str: string): boolean {
    // A simple heuristic: FA addresses usually don't contain '::'
    return !str.includes("::");
}

export async function findBestRoute(
    amount: number,
    fromToken: string,
    toToken: string,
    sources: Source[],
    fromDecimals: number,
    toDecimals: number,
): Promise<PoolWithOutputAmount[]> {
    let allPools: Array<PoolInfo> = [];
    const fromTokenFA = isFAAddress(fromToken)
        ? fromToken
        : exampleTokens.find(t => t.address === fromToken)?.fa_address;

    const toTokenFA = isFAAddress(toToken)
        ? toToken
        : exampleTokens.find(t => t.address === toToken)?.fa_address;

    const fromTokenCoin = !isFAAddress(fromToken)
        ? fromToken
        : exampleTokens.find(t => t.address === toToken)?.address;

    const toTokenCoin = !isFAAddress(toToken)
        ? toToken
        : exampleTokens.find(t => t.address === toToken)?.address;

    if (sources.includes("liquidswap") && fromTokenCoin && toTokenCoin) {
        const liquidswapPools = await liquidswap.fetchMatchingPool(fromTokenCoin, toTokenCoin);
        if (liquidswapPools) allPools = [...allPools, ...liquidswapPools];
    }
    if (sources.includes("thalaswap_v2") && fromTokenFA && toTokenFA) {
        const thalaswapV2Pools = await thalaswapV2.fetchMatchingPool(fromTokenFA, toTokenFA);
        if(thalaswapV2Pools) allPools = [...allPools, ...thalaswapV2Pools];
    }


    // Todo and check: Pool with stable matters
    // const fromTokenMeta = exampleTokens.find(t => t.address === fromToken || t.fa_address === fromToken);
    // const toTokenMeta = exampleTokens.find(t => t.address === toToken || t.fa_address === toToken);

    // const expectStable = fromTokenMeta?.curve === "stable" || toTokenMeta?.curve === "stable";
    const sortedPools = getPoolsWithOutputAmount(
        allPools,
        amount,
        fromDecimals,
        toDecimals,
        fromTokenCoin,
        toTokenCoin,
        fromTokenFA,
        toTokenFA,
    )
    return sortedPools;
}

export const aggregator = {
    findBestRoute
}
function getPoolsWithOutputAmount(pools: PoolInfo[], amountIn: number, fromDecimals: number, toDecimals: number, fromTokenCoin?: string, toTokenCoin?: string, fromTokenFA?: string, toTokenFA?: string): Array<PoolWithOutputAmount> {
    if (!pools || pools.length === 0) return [];

    const scoredPools = pools.map(pool => {
        const fromCoin = pool.assets.find((value) => value.address === fromTokenCoin);
        const toCoin = pool.assets.find((value) => value.address === toTokenCoin);
        const fromFA = pool.assets.find((value) => value.address === fromTokenFA);
        const toFA = pool.assets.find((value) => value.address === toTokenFA);
        let amountOut = 0;
        if(pool.source === "liquidswap") {
            if(Number(fromCoin?.reserves) > 0 && Number(toCoin?.reserves) > 0){
                const out = liquidswap.getAmountOut(
                    pool.poolType.toString(),
                    Number(fromCoin?.reserves),
                    Number(toCoin?.reserves),
                    fromDecimals,
                    toDecimals,
                    pool.swapFee,
                    amountIn
                )
                amountOut = out.trunc().toNumber()
            }
        }
        if(pool.source === "thalaswap_v2") {
            if(Number(fromFA?.reserves) > 0 &&  Number(toFA?.reserves) > 0){
                console.log(pool.assets)
                const out = thalaswapV2.getAmountOut(
                    Number(pool.poolType),
                    Number(fromFA?.reserves),
                    Number(toFA?.reserves),
                    pool.swapFee,
                    amountIn,
                    fromFA?.weight ?? 0,
                    toFA?.weight ?? 0,
                    pool.amp_factor
                )
                amountOut = out.trunc().toNumber()
            }
        }
        return {
            ...pool,
            amountIn,
            amountOut
        }
      
    });

    scoredPools.sort((a, b) => b.amountOut - a.amountOut);
    return scoredPools;
}
