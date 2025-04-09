import NodeCache from "node-cache";
import { type ProcessedPool as ThalaPool } from "../dexes/thalaswap_v2";
import { type ProcessedPool as LiquidswapPool } from "../dexes/liquidswap_v05";
const cache = new NodeCache();

export function setThalaswapV2Pools(pools: ThalaPool[]) {
    cache.set("THALA_V2-POOLS", { pools })
}

export function retrieveThalaswapV2Pools() {
    const data = cache.get("THALA_V2-POOLS");
    if(data) return data as { pools: ThalaPool[] };
}

export function setLiquidswapV05Pool(pools: LiquidswapPool[]) {
    const prevData = retrieveLiquidswapV05Pools();
    if(!prevData) {
        cache.set("LIQUIDSWAP_V05-POOLS", { pools })
    } else {
        const newPools = [...prevData.pools, ...pools];
        cache.set("LIQUIDSWAP_V05-POOLS", { pools: newPools })
    }
} 

export function retrieveLiquidswapV05Pools() {
    const data = cache.get("LIQUIDSWAP_V05-POOLS");
    if(data) return data as { pools: LiquidswapPool[] };
}