import { retrieveLiquidswapV05Pools, setLiquidswapV05Pool } from "../misc/cache";
import { createLogger } from "../misc/utils";
import { getAppConfig } from "../misc/utils";
import { SDK } from '@pontem/liquidswap-sdk';

const logger = createLogger("liquidswap");

const { nodeUrl } = getAppConfig()
const sdk = new SDK({
    nodeUrl,
});

type Curve = "stable" | "uncorrelated";

export type ProcessedPool = {
    assets: Array<{ asset: string, balance: string }>
    dao_fee: string;
    fee: number;
    locked: boolean;
    poolType: Curve,
    ts: number;
}

async function fetchLiquidityPoolResource(fromToken: string, toToken: string, curveType: Curve) {
    try {
        const poolExists = await sdk.Liquidity.checkPoolExistence({
            fromToken: fromToken,
            toToken: toToken,
            curveType,
        });
        if(poolExists) {
            return (await sdk.Swap.getLiquidityPoolResource({
                curveType,
                fromToken,
                toToken,
            }))
        }
    } catch (error) {
        logger.error(error)
    }
}

async function fetchLiquidswapPool(fromToken: string, toToken: string) {
    try {
        let poolUncorrelated = await fetchLiquidityPoolResource(fromToken, toToken, "uncorrelated");
        let poolStable = await fetchLiquidityPoolResource(fromToken, toToken, "stable");
        const ts = Date.now()
        const processedPools: Array<ProcessedPool> = []
        if(poolUncorrelated && poolUncorrelated.liquidityPoolResource) {
            const assets = [
                {
                    asset: fromToken,
                    balance: poolUncorrelated.liquidityPoolResource.data.coin_x_reserve.value
                },
                {
                    asset: toToken,
                    balance: poolUncorrelated.liquidityPoolResource.data.coin_y_reserve.value
                }
            ]
           processedPools.push({
            assets,
            dao_fee: (poolUncorrelated.liquidityPoolResource.data as any)?.dao_fee || "",
            fee: poolUncorrelated.liquidityPoolResource.data.fee,
            locked: (poolUncorrelated.liquidityPoolResource.data as any).locked,
            poolType: "uncorrelated",
            ts
           })
        }
        if(poolStable && poolStable.liquidityPoolResource) {
            const assets = [
                {
                    asset: fromToken,
                    balance: poolStable.liquidityPoolResource.data.coin_x_reserve.value
                },
                {
                    asset: toToken,
                    balance: poolStable.liquidityPoolResource.data.coin_y_reserve.value
                }
            ]
            processedPools.push({
             assets,
             dao_fee: (poolStable.liquidityPoolResource.data as any)?.dao_fee || "",
             fee: poolStable.liquidityPoolResource.data.fee,
             locked: (poolStable.liquidityPoolResource.data as any).locked,
             poolType: "stable",
             ts
            })
        }
        if(processedPools.length == 0) throw new Error("POOL NOT FOUND")
        setLiquidswapV05Pool(processedPools)
    } catch (error) {
        logger.error(error)
    }
}


async function getPoolsInfoByTokens(fromToken: string, toToken: string) {
    try {
        const poolData = retrieveLiquidswapV05Pools();
        if(poolData) {
            const { pools } = poolData;
            const matchingPools = pools.filter((pool: any) => {
                if (!pool.assets || pool.assets.length < 2) return false;
            
                const assetSymbols = pool.assets.map((a: any) => a.asset.toLowerCase());
            
                return (
                    assetSymbols.includes(fromToken.toLowerCase()) &&
                    assetSymbols.includes(toToken.toLowerCase())
                );
            });
            if(matchingPools.length == 0) {
                // fetch the pool for the next time
            }
            return matchingPools;
        }
    } catch (error) {
        logger.error(error)
    }
}

export const liquidswapV05 = {
    fetchLiquidswapPool
}