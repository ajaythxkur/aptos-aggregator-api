import express from "express";
import { createLogger } from "../misc/utils";
import { findBestRoute } from "../aggregator/findBestRoute";
import { Source } from "../aggregator/types";
import { TokenList } from "../models/TokenList";
import { retrieveliquidswapPools, retrieveThalaswapV1Pools, retrieveThalaswapV2Pools } from "../cache/node-cache";
import { aggregator } from "../misc/aggregator";

const logger = createLogger("appRoutes");
const router = express.Router();

router.get("/quote", async(req: express.Request, res: express.Response) => {
    try {
        const { amount, from, to, sources } = req.query;
        if(!amount || !from || !to || !sources) {
            throw new Error("Insufficient query params")
        }
        const data = await findBestRoute(
            Number(amount),
            from.toString(),
            to.toString(),
            sources.toString().split(",") as Source[],
        )
        // const data = await aggregator.findBestRoute(
        //     Number(amount),
        //     from.toString(),
        //     to.toString(),
        //     sources.toString().split(",") as Source[],
        //     8,
        //     6
        // )
        res.json({ data })

    } catch (error: any) {
        logger.error(error)
        res.status(500).json({ message: error.message })
    }
})

router.get("/tokens", async(req: express.Request, res: express.Response) => {
    try {
        const data = await TokenList.findAll();
        res.json({ data })
    } catch (error: any) {
        res.status(500).json(`${error.message}`)
    }
})

router.get("/cache", async(req: express.Request, res: express.Response) => {
    try {
        const liquidswap = retrieveliquidswapPools();
        // const thalaswap_v1 = retrieveThalaswapV1Pools();
        // const thalaswap_v2 = retrieveThalaswapV2Pools();
        res.json({ liquidswap })
    } catch (error: any) {
        res.status(500).json(`${error.message}`)
    }
})

export const appRoutes = router;