import { createLogger, getAppConfig } from "../misc/utils";
import { nodeEvent } from "../misc/emitter";
import { SDK } from '@pontem/liquidswap-sdk';
import { is_sorted, getCoinOutWithFees, getCoinsOutWithFeesStable, d } from "@pontem/liquidswap-sdk/dist/tsc/utils";
import { Asset, PoolInfo } from "../aggregator/types";
import { retrieveliquidswapPools, setliquidswapPool } from "../cache/node-cache";

const logger = createLogger("liquidswap");

const { nodeUrl } = getAppConfig()
const sdk = new SDK({
    nodeUrl,
});

type Curve = "stable" | "uncorrelated";

async function fetchLiquidityPoolResource(fromToken: string, toToken: string, curveType: Curve, version: 0 | 0.5 | undefined) {
    try {
        const poolExists = await sdk.Liquidity.checkPoolExistence({
            fromToken: fromToken,
            toToken: toToken,
            curveType,
        });
        if (poolExists) {
            return (await sdk.Swap.getLiquidityPoolResource({
                curveType,
                fromToken,
                toToken,
                version
            }))
        }
    } catch (error) {
        logger.error(error)
    }
}

async function fetchLiquidswapPool(fromToken: string, toToken: string, version: 0 | 0.5 | undefined) {
    try {
        let poolUncorrelated = await fetchLiquidityPoolResource(fromToken, toToken, "uncorrelated", version);
        let poolStable = await fetchLiquidityPoolResource(fromToken, toToken, "stable", version);
        const ts = Date.now()
        const processedPools: Array<PoolInfo> = []
        const isSorted = is_sorted(fromToken, toToken);
        const [sortedFrom, sortedTo] = isSorted
            ? [fromToken, toToken]
            : [toToken, fromToken];

        if (poolUncorrelated && poolUncorrelated.liquidityPoolResource) {
            

            const fromReserve = !isSorted
                ? poolUncorrelated.liquidityPoolResource.data.coin_x_reserve.value
                : poolUncorrelated.liquidityPoolResource.data.coin_y_reserve.value;
            const toReserve = !isSorted
                ? poolUncorrelated.liquidityPoolResource.data.coin_y_reserve.value
                : poolUncorrelated.liquidityPoolResource.data.coin_x_reserve.value;

            const assets: Asset[] = [
                {
                    address: sortedFrom,
                    reserves: Number(fromReserve),
                },
                {
                    address: sortedTo,
                    reserves: Number(toReserve),
                }
            ]
            processedPools.push({
                assets,
                poolId: poolUncorrelated.liquidityPoolType,
                source: "liquidswap",
                extraFee: Number((poolUncorrelated.liquidityPoolResource.data as any)?.dao_fee),
                swapFee: poolUncorrelated.liquidityPoolResource.data.fee,
                poolType: "uncorrelated",
                ts
            })
        }
        if (poolStable && poolStable.liquidityPoolResource) {
            const fromReserve = !isSorted
                ? poolStable.liquidityPoolResource.data.coin_x_reserve.value
                : poolStable.liquidityPoolResource.data.coin_y_reserve.value;
            const toReserve = !isSorted
                ? poolStable.liquidityPoolResource.data.coin_y_reserve.value
                : poolStable.liquidityPoolResource.data.coin_x_reserve.value;
            const assets: Asset[] = [
                {
                    address: sortedFrom,
                    reserves: Number(fromReserve),
                },
                {
                    address: sortedTo,
                    reserves: Number(toReserve),
                }
            ]
            processedPools.push({
                assets,
                poolId: poolStable.liquidityPoolType,
                source: "liquidswap",
                extraFee: Number((poolStable.liquidityPoolResource.data as any)?.dao_fee),
                swapFee: poolStable.liquidityPoolResource.data.fee,
                poolType: "stable",
                ts
            })
        }
        if (processedPools.length == 0) throw new Error("POOL NOT FOUND")
        setliquidswapPool(processedPools)
    } catch (error) {
        logger.error(error)
    }
}


function fetchMatchingPool(fromToken: string, toToken: string) {
    try {
        const poolData = retrieveliquidswapPools();
        if (poolData) {
            const { pools } = poolData;
            const matchingPools = pools.filter((pool: any) => {
                if (!pool.assets || pool.assets.length < 2) return false;

                const assetSymbols = pool.assets.map((a: Asset) => a.address.toLowerCase());

                return (
                    assetSymbols.includes(fromToken.toLowerCase()) &&
                    assetSymbols.includes(toToken.toLowerCase())
                );
            });
            if (matchingPools.length == 0) {
                nodeEvent.emit("LIQUIDSWAP_POOL_FETCH", fromToken, toToken)
            }
            return matchingPools;
        } else {
            nodeEvent.emit("LIQUIDSWAP_POOL_FETCH", fromToken, toToken)
        }
    } catch (error) {
        logger.error(error)
    }
}


function getAmountOut(poolType: string, reserveIn: number, reserveOut: number, scaleIn: number, scaleOut: number, fee: number, amount: number)  {
    const out = poolType === "stable" ? getCoinsOutWithFeesStable(
        d(amount), 
        d(reserveIn),
        d(reserveOut),
        d(scaleIn),
        d(scaleOut),
        d(fee)
    ) : getCoinOutWithFees(
        d(amount),
        d(reserveIn),
        d(reserveOut),
        d(fee)
    )
    return out
}

async function refreshData() {
    try {
        const pools = retrieveliquidswapPools();
        if(pools) {
            for(let i=0; i<pools.pools.length;i++) {
                const pool = pools.pools[i];
                const fromToken = pool.assets[0].address ?? "";
                const toToken = pool.assets[1].address ?? "";
                await fetchLiquidswapPool(fromToken, toToken, 0);
                await fetchLiquidswapPool(fromToken, toToken, 0.5);
            }
        }
    } catch (error) {
        logger.error(error)
    }
}

async function getData() {

}
export const liquidswap = {
    fetchLiquidswapPool,
    fetchMatchingPool,
    getAmountOut,
    refreshData,
    getData
}