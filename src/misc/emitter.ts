import { EventEmitter } from "node-cache";
import { createLogger } from "./utils";

const logger = createLogger("node-events")
export const nodeEvent = new EventEmitter();

import { liquidswap } from "../dexes/liquidswap";
import { thalaswapV2 } from "../dexes/thalaswap_v2";

nodeEvent.on("LIQUIDSWAP_POOL_FETCH", async(fromToken: string, toToken: string) => {
    logger.info(`Fetching liquidswap pool for types: ${fromToken} - ${toToken}`)
    await liquidswap.fetchLiquidswapPool(fromToken, toToken, 0);
    await liquidswap.fetchLiquidswapPool(fromToken, toToken, 0.5);
})

nodeEvent.on("THALASWAP_V2_POOL_FETCH", async() => {
    logger.info(`Fetching thalaswap pools`)
    await thalaswapV2.fetchThalaPools()
})


