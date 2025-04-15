import { EventEmitter } from "node-cache";
import { PoolKeys } from "./enums";
import { Liquidswap } from "../externals/liquidswap";
import { redis } from "../database/redis";
import { LiquidswapV5 } from "../externals/liquidwap_v5";
import { ThalaswapV1 } from "../externals/thalaswap_v1";
import { ThalaswapV2 } from "../externals/thalaswap_v2";
import { createLogger } from "./logger";
import { TokenList } from "../models/TokenList";
import { CHAIN } from "./env";

const logger = createLogger("events")
export const event = new EventEmitter();

event.on("TOKEN_LIST", async() => {
    try {
        logger.info(`Processing TOKEN_LIST`)
        const pools = await TokenList.findAll({ where: { chain: CHAIN }})
        redis.set("TOKEN_LIST", pools)
    } catch (error) {
        logger.error(error)
    }
})
event.on(PoolKeys.LIQUIDSWAP_POOLS, async() => {
    try {
        logger.info(`Processing ${PoolKeys.LIQUIDSWAP_POOLS}`)
        const pools = await new Liquidswap().getPools();
        redis.set(PoolKeys.LIQUIDSWAP_POOLS, pools)
    } catch (error) {
        logger.error(error)
    }
})

event.on(PoolKeys.LIQUIDSWAP_V5_POOLS, async() => {
    try {
        logger.info(`Processing ${PoolKeys.LIQUIDSWAP_V5_POOLS}`)

        const pools = await new LiquidswapV5().getPools();
        redis.set(PoolKeys.LIQUIDSWAP_V5_POOLS, pools)
    } catch (error) {
        logger.error(error)
    }
})

event.on(PoolKeys.THALASWAP_V1_POOLS, async() => {
    try {
        logger.info(`Processing ${PoolKeys.THALASWAP_V1_POOLS}`)
        const pools = await new ThalaswapV1().getPools();
        redis.set(PoolKeys.THALASWAP_V1_POOLS, pools)
    } catch (error) {
        logger.error(error)
    }
})

event.on(PoolKeys.THALASWAP_V2_POOLS, async() => {
    try {
        logger.info(`Processing ${PoolKeys.THALASWAP_V2_POOLS}`)
        const pools = await new ThalaswapV2().getPools();
        redis.set(PoolKeys.THALASWAP_V2_POOLS, pools)
    } catch (error) {
        logger.error(error)
    }
})
