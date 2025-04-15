import express from "express";
import { createLogger } from "../utils/logger";
import { agMath } from "../aggregator-math";
import { Sources } from "../types/AggregatorTypes";

const logger = createLogger("quote-controller");

export default {
    async getQuote(req: express.Request, res: express.Response) {
        try {
            const { amountIn, fromToken, targetToken, sources } = req.query;
            if(!amountIn || !fromToken || !targetToken || !sources) throw new Error("Missing query params!!")
            const data = await agMath.findRoutes(
                Number(amountIn),
                fromToken.toString(),
                targetToken.toString(),
                sources.toString().split(",") as Sources[]
            )
            res.json({ data })
        } catch (error: any) {
            logger.error(error)
            res.status(500).json({ message: error.message })
        }
    }
}