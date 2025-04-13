import dotenv from "dotenv"
dotenv.config()
import express, { Request, Response } from "express";
import cors from "cors";
import helmet from "helmet";
import http from "http"
import { createLogger } from "./misc/utils";
import { poller } from "./cron/poller";
const logger = createLogger("index")

const app = express();
app.use(express.json());
app.use(cors());
app.use(helmet());

app.get("/", async(_req: Request, res: Response)=>{
    res.json({ message: "working" })
})
import { appRoutes } from "./routes/app-routes";
app.use("/v1", appRoutes);

// app.get("*", async(_req: Request, res: Response)=>{
//     res.status(404).json({ message: "404 not found" })
// })

poller.start();

const server =  http.createServer(app);
const PORT = process.env.PORT || 8080;

server.listen(PORT, function () {
    logger.info(`[started]: http://localhost:${PORT}`)
})
