import { EventEmitter } from "node-cache";
import { createLogger } from "../misc/utils";

const logger = createLogger("event-emitter")
export const nodeEvent = new EventEmitter();

import { liquidswap } from "../dexes/liquidswap";
import { thalaswapV2 } from "../dexes/thalaswap_v2";
import { thalaswapV1 } from "../dexes/thalaswap_v1";

nodeEvent.on("LIQUIDSWAP_POOL_FETCH", async(fromToken: string, toToken: string) => {
    logger.info(`Fetching liquidswap pool for types: ${fromToken} - ${toToken}`)
    await liquidswap.fetchLiquidswapPool(fromToken, toToken, 0.5);
    // await liquidswap.fetchLiquidswapPool(fromToken, toToken, 0);
})

nodeEvent.on("THALASWAP_V2_POOL_FETCH", async() => {
    logger.info(`Fetching thalaswap v2 pools`)
    await thalaswapV2.fetchThalaPools()
})

nodeEvent.on("THALASWAP_V1_POOL_FETCH", async() => {
    logger.info(`Fetching thalaswap v1 pools`)
    await thalaswapV1.fetchThalaPools()
})


