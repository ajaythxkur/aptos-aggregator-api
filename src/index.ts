import express from "express";
import cors from "cors";
import helmet from "helmet";
import http from "http"
import { PORT } from "./utils/env";
import { appRoutes } from "./routes/app-routes";
import { createLogger } from "./utils/logger";
const logger = createLogger("index");

const app = express();
app.use(express.json());
app.use(cors());
app.use(helmet());

app.get("/", (_req: express.Request, res: express.Response) => {
    res.json({ status: "working" })
})
app.use("/v1", appRoutes);
app.use((_req: express.Request, res: express.Response) => {
    res.status(404).json({ status: "not-found" });
});
// Scheduler
import "./scheduler/task";
// 
const server = http.createServer(app);

server.listen(PORT, function(){
    logger.info(`Server started at http://localhost:${PORT}`)
})