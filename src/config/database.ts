import { Sequelize } from "sequelize";
import { createLogger } from "../misc/utils";

const logger = createLogger("database");

const db = new Sequelize(process.env.DATABASE_URL!, {
    logging: false
});

(async()=>{
    try {
        await db.authenticate();
        logger.info('Connection established successfully')
    } catch (error) {
        logger.error(error)
    }
})()

export {
    db,
    Sequelize
}