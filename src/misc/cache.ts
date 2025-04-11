import NodeCache from "node-cache";
import { PoolInfo } from "./aggregator";
const cache = new NodeCache();

export function setThalaswapV2Pools(pools: PoolInfo[]) {
    cache.set("THALA_V2-POOLS", { pools })
}

export function retrieveThalaswapV2Pools() {
    const data = cache.get("THALA_V2-POOLS");
    if(data) return data as { pools: PoolInfo[] };
}

export function setliquidswapPool(pools: PoolInfo[]) {
    const prevData = retrieveliquidswapPools();
    if(!prevData) {
        cache.set("liquidswap-POOLS", { pools })
    } else {
        const newPools = [...prevData.pools, ...pools];
        cache.set("liquidswap-POOLS", { pools: newPools })
    }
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