import express from "express";
import { createLogger } from "../misc/utils";
import { retrieveThalaswapV1Pools, retrieveThalaswapV2Pools } from "../misc/cache";
import { aggregator, Source } from "../misc/aggregator";
const logger = createLogger("appRoutes");
const router = express.Router();

router.get("/quote", async(req: express.Request, res: express.Response) => {
    try {
        const { amount, from, to, sources, fromDecimals, toDecimals } = req.query;
        if(!amount || !from || !to || !sources || !fromDecimals || !toDecimals) {
            throw new Error("Insufficient query params")
        }
        const route = await aggregator.findBestRoute(
            Number(amount),
            from.toString(),
            to.toString(),
            sources.toString().split(",") as Source[],
            Number(fromDecimals),
            Number(toDecimals),
        )
        res.json({ route })

    } catch (error) {
        logger.error(error)
        res.status(500).json(`Something went wrong`)
    }
})

router.get('/cached-thalav1',async(req: express.Request, res: express.Response) => {
    try {
        const pools = retrieveThalaswapV1Pools();
        res.json({ pools })

    } catch (error) {
        logger.error(error)
        res.status(500).json(`Something went wrong`)
    }
})
router.get('/cached-thalav2',async(req: express.Request, res: express.Response) => {
    try {
        const pools = retrieveThalaswapV2Pools();
        res.json({ pools })

    } catch (error) {
        logger.error(error)
        res.status(500).json(`Something went wrong`)
    }
})

export const appRoutes = router;