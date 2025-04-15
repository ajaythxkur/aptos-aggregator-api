import { d } from "@pontem/liquidswap-sdk/dist/tsc/utils";
import { liquidswap } from "../dexes/liquidswap";
import { thalaswapV1 } from "../dexes/thalaswap_v1";
import { thalaswapV2 } from "../dexes/thalaswap_v2";
import { pow_10 } from "../misc/utils";
import { FoundPool, Route } from "./types";

export function simulateRoute(
    pools: FoundPool[],
    amountIn: number,
): [Route[], FoundPool[]] {
    let currentInput = amountIn
    const routes: Route[] = []
    for (const pool of pools) {
        const fromAsset = pool.assets.find(a => a.address === pool.fromToken.coinAddress || a.address === pool.fromToken.faAddress);
        const toAsset = pool.assets.find(a => a.address === pool.toToken.coinAddress || a.address === pool.toToken.faAddress && a.reserves > 0); // pick any other valid token
        const fromToken = pool.fromToken;
        const toToken = pool.toToken;
        if(!fromToken.decimals || !toToken.decimals) continue;
        if(!fromAsset || !toAsset) continue;
        // Need to confirm this check for pools with decimals scaled down
        // if (currentInput > fromAsset.reserves * 0.3) continue;
        const amountWasIn = currentInput;
        if (pool.source === "liquidswap") {
            if (fromAsset.reserves > 0 && toAsset.reserves > 0) {
                const out = liquidswap.getAmountOut(
                    pool.poolType.toString(),
                    Number(fromAsset.reserves),
                    Number(toAsset.reserves),
                    fromToken.decimals,
                    toToken.decimals,
                    Number(pool.swapFee),
                    currentInput
                );
                // pool.poolType.toString(),
                // Number(fromCoin?.reserves),
                // Number(toCoin?.reserves),
                // fromDecimals,
                // toDecimals,
                // pool.swapFee,
                // amountIn
                currentInput = out.trunc().toNumber();
            }
        }

        else if (pool.source === "thalaswap_v2") {
            if (fromAsset.reserves > 0 && toAsset.reserves > 0) {
                let rates: number[] = [];
                if (fromAsset.rates && toAsset.rates) {
                    rates = [fromAsset.rates, toAsset.rates];
                }

                const out = thalaswapV2.getAmountOut(
                    pool.poolType.toString(),
                    fromAsset.reserves,
                    toAsset.reserves,
                    pool.swapFee,
                    currentInput / pow_10(fromToken.decimals),
                    fromAsset.weight ?? 0,
                    toAsset.weight ?? 0,
                    pool.amp_factor,
                    rates
                );

                currentInput = d(out.toNumber() * pow_10(toToken.decimals)).trunc().toNumber();
            }
        }

        else if (pool.source === "thalaswap_v1") {
            if (fromAsset.reserves > 0 && toAsset.reserves > 0) {
                let rates: number[] = [];
                if (fromAsset.rates && toAsset.rates) {
                    rates = [fromAsset.rates, toAsset.rates];
                }
                const out = thalaswapV1.getAmountOut(
                    pool.poolType.toString(),
                    fromAsset.reserves,
                    toAsset.reserves,
                    pool.swapFee,
                    currentInput / pow_10(fromToken.decimals),
                    fromAsset.weight ?? 0,
                    toAsset.weight ?? 0,
                    pool.amp_factor,
                    rates
                );
                currentInput = d(out.toNumber() * pow_10(toToken.decimals)).trunc().toNumber();
            }
        } else {
            continue;
        }
        routes.push({
            fromToken,
            toToken,
            amountIn: amountWasIn,
            amountOut: currentInput,
            source: pool.source,
            pool_type: pool.poolType
        })
    }

    return [routes, pools];
}
