import express from "express";
import quoteController from "../controllers/quote-controller";
import tokenlistController from "../controllers/tokenlist-controller";

const router = express.Router();

router.get(`/quote`, quoteController.getQuote);
// Add validation and admin middleware
router.post("/create-token", tokenlistController.createToken);
router.get("/get-tokens", tokenlistController.getTokens);
export const appRoutes = router;