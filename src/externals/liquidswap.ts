import { LIQUIDSWAP_MODULE_ACCOUNT, LIQUIDSWAP_RESOURCE_ACCOUNT } from "../utils/env";
import { aptosSdk } from "../libs/aptosSdk";
import { Pool, PoolType } from "../types/AggregatorTypes";
export class Liquidswap {
    async getPools(): Promise<Pool[]> {
        const resources = await aptosSdk.getAccountResources(LIQUIDSWAP_RESOURCE_ACCOUNT!, 10000);
        if (!resources) return []
        const poolResources = resources.filter((r) => r.type.startsWith(
            `${LIQUIDSWAP_MODULE_ACCOUNT!}::liquidity_pool::LiquidityPool<`
        ))
        return poolResources.map((r: any) => {
            const coins = getCoins(r.type)
            return {
                poolId: r.type,
                assets: [coins[0], coins[1]],
                poolType: getPoolType(coins[2]),
                reserves: [Number(r.data.coin_x_reserve.value), Number(r.data.coin_x_reserve.value)],
                daoFee: Number(r.data.dao_fee),
                fee: Number(r.data.fee),
                locked: r.data.locked,
                scales: [Number(r.data.x_scale), Number(r.data.y_scale)],
                isScaledDown: false,
                source: "liquidswap"
            }
        })
    }
}

function getPoolType(address: string): PoolType {
    if (address === `${LIQUIDSWAP_MODULE_ACCOUNT!}::curves::Uncorrelated`) {
        return "uncorrelated"
    } else {
        return "stable"
    }
}

function getCoins(resourceType: string) {
    const start = resourceType.indexOf("<");
    const end = resourceType.lastIndexOf(">");
    let coins: string[] = [];
    if (start !== -1 && end !== -1) {
        const inner = resourceType.substring(start + 1, end);
        coins = inner.split(",").map(s => s.trim());
    }
    return coins
}