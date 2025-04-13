import { z } from "zod";

const createTokenSchema = z.object({
   name: z.string(),
   symbol: z.string(),
   decimals: z.string()
});

export {
    createTokenSchema
}
