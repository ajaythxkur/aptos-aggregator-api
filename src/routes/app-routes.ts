import express from "express";
import { createLogger } from "../misc/utils";
import { findBestRoute } from "../aggregator/findBestRoute";
import { Source } from "../aggregator/types";
import { TokenList } from "../models/TokenList";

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

export const appRoutes = router;