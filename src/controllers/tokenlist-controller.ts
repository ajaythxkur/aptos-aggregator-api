import express from "express";
import { createLogger } from "../utils/logger";
import { redis } from "../database/redis";
import { TokenList } from "../models/TokenList";
const logger = createLogger("tokenlist-controller");

export default {
    async getTokens(_req: express.Request, res: express.Response) {
        try {
            const data = await TokenList.findAll();
            res.json({ data })
        } catch (error: any) {
            logger.error(error)
            res.status(500).json({ message: error.message })
        }
    },
    async createToken(req: express.Request, res: express.Response) {
        try {
            const { name, symbol, logoUrl, decimals, coinAddress, faAddress, chain, tags } = req.body;
            await TokenList.create({
                name,
                symbol,
                logoUrl,
                decimals,
                coinAddress,
                faAddress,
                chain,
                tags
            })
            res.json({ message: "Token saved successfully" })
        } catch (error: any) {
            logger.error(error)
            res.status(500).json({ message: error.message })
        }
    }
}