import Redis from "ioredis";
import { createLogger } from "../utils/logger";

const logger = createLogger("redis");

const redisClient = new Redis();

async function set(key: string, data: any) {
    await redisClient.set(key, JSON.stringify(data));
    logger.info(`Saved ${key}`);
}

async function get<T = any>(key: string): Promise<T | null> {
    logger.info(`Fetching ${key}`);
    const raw = await redisClient.get(key);
    if (!raw) {
        logger.info(`No value found for ${key}`);
        return null;
    }

    try {
        const parsed = JSON.parse(raw);
        logger.info(`Fetched ${key}`);
        return parsed;
    } catch (e) {
        logger.error(`Error parsing value for ${key}: ${e}`);
        return null;
    }
}

export const redis = {
    set,
    get
};
