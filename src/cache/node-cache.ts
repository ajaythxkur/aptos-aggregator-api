import NodeCache from "node-cache";
import { Asset, PoolInfo } from "../aggregator/types";
import { TokenListAttributes } from "../models/TokenList";
const cache = new NodeCache();

function areAssetsEqual(assetsA: Asset[], assetsB: Asset[]) {
    if (assetsA.length !== assetsB.length) return false;

    const setA = new Set(assetsA.map(a => a.address));
    const setB = new Set(assetsB.map(a => a.address));

    if (setA.size !== setB.size) return false;

    for (const addr of setA) {
        if (!setB.has(addr)) return false;
    }

    return true;
}

export function setThalaswapV2Pools(pools: PoolInfo[]) {
    cache.set("THALA_V2-POOLS", { pools })
}

export function retrieveThalaswapV2Pools() {
    const data = cache.get("THALA_V2-POOLS");
    if(data) return data as { pools: PoolInfo[] };
}

export function setliquidswapPool(pools: PoolInfo[]) {
    const prevData = retrieveliquidswapPools();
    
    if (!prevData) {
        cache.set("liquidswap-POOLS", { pools });
        return;
    }

    const updatedPools: PoolInfo[] = [...prevData.pools];

    for (const newPool of pools) {
        const existingIndex = updatedPools.findIndex(
            (p) => areAssetsEqual(p.assets, newPool.assets)
        );

        if (existingIndex !== -1) {
            // Replace the existing pool
            updatedPools[existingIndex] = newPool;
        } else {
            // Add new pool
            updatedPools.push(newPool);
        }
    }

    cache.set("liquidswap-POOLS", { pools: updatedPools });
}
export function refreshLiquidswapPool(pools: PoolInfo[]) {
    cache.set("liquidswap-POOLS", { pools })
} 
export function retrieveliquidswapPools() {
    const data = cache.get("liquidswap-POOLS");
    if(data) return data as { pools: PoolInfo[] };
}

export function setThalaswapV1Pools(pools: PoolInfo[]) {
    cache.set("THALA_V1-POOLS", { pools })
}

export function retrieveThalaswapV1Pools() {
    const data = cache.get("THALA_V1-POOLS");
    if(data) return data as { pools: PoolInfo[] };
}

export function setTokenList(data: TokenListAttributes[]) {
    cache.set("TOKEN-LIST", { data })
}

export function retrieveTokenList() {
    const data = cache.get("TOKEN-LIST");
    if(data) return data as { data: TokenListAttributes[] };
}