import { NetworkToNetworkName } from "@aptos-labs/ts-sdk";
import { AssetIndex, BalanceIndex, ThalaswapRouter } from "@thalalabs/router-sdk";
import { APTOS_NETWORK, APTOS_NODE_URL, THALA_MULTI_ROUTER_ADDRESS, THALA_V1_RESOURCE_ADDRESS, THALA_V2_LENS_ADDRESS, THALA_V2_RESOURCE_ADDRESS } from "../utils/env";
import { Pool } from "../types/AggregatorTypes";
const router = new ThalaswapRouter({
    network: NetworkToNetworkName[APTOS_NETWORK ?? "devnet"],
    fullnode: APTOS_NODE_URL!,
    multirouterAddress: THALA_MULTI_ROUTER_ADDRESS!,
    resourceAddress: THALA_V1_RESOURCE_ADDRESS!,
    v2LensAddress: THALA_V2_LENS_ADDRESS!,
    v2ResourceAddress: THALA_V2_RESOURCE_ADDRESS!,
})
export class ThalaswapV2 {
    async getPools(): Promise<Pool[]> {
        const v2Pools = await router.client.getV2Pools();
        return v2Pools.map(v => {
            const assets = [
                "asset0",
                "asset1",
                "asset2",
                "asset3",
                "asset4",
                "asset5",
            ]
                .filter((a) => v[a as AssetIndex])
                .map((a) => v[a as AssetIndex]!.address);
            const decimals = [
                "asset0",
                "asset1",
                "asset2",
                "asset3",
                "asset4",
                "asset5",
            ]
                .filter((a) => v[a as AssetIndex])
                .map((a) => v[a as AssetIndex]!.decimals);
            const reserves = [
                "balance0",
                "balance1",
                "balance2",
                "balance3",
                "balance4",
                "balance5",
            ]
                .filter((_, i) => assets[i])
                .map((b) => v[b as BalanceIndex] as number);
            return {
                poolId: v.type,
                assets,
                fee: v.swapFee,
                poolType: v.poolType,
                reserves,
                weights: v.weights,
                amp: v.amp,
                isScaledDown: true,
                source: "thalaswap_v2",
                decimals
            }
        })
    }
}
