import express from "express";
import { createLogger } from "../misc/utils";
import { retrieveThalaswapV2Pools } from "../misc/cache";
import { liquidswapV05 } from "../dexes/liquidswap_v05";
const logger = createLogger("appRoutes");
const router = express.Router();

router.get("/quote", async(req: express.Request, res: express.Response) => {
    try {
        const amount = req.query.amount;
        const from = req.query.from;
        const to = req.query.to;
        const sources = req.query.sources ? (req.query.sources as string).split(",") : null;
        if(!amount || !from || !to || !sources) {
            throw new Error("Insufficient query params")
        }
        const parsedAmount = await liquidswapV05.fetchLiquidswapPool(from.toString(), to.toString())
        res.json({ parsedAmount })

    } catch (error) {
        logger.error(error)
        res.status(500).json(`Something went wrong`)
    }
})

router.get('/cached-thala',async(req: express.Request, res: express.Response) => {
    try {
        const pools = retrieveThalaswapV2Pools();
        res.json({ pools })

    } catch (error) {
        logger.error(error)
        res.status(500).json(`Something went wrong`)
    }
})

export const appRoutes = router;