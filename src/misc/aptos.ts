import { EntryFunctionArgumentTypes, SimpleEntryFunctionArgumentTypes, TypeArgument } from "@aptos-labs/ts-sdk";
import { getAptosClient } from "./getAptosClient";
import { createLogger } from "./utils";

const logger = createLogger("aptos")

const aptosClient = getAptosClient();

async function getTokenMetadata(asset_type: string) {
    const exists = (await aptosClient.getFungibleAssetMetadata({
        options: {
            where: {
                asset_type: {
                    _eq: asset_type
                },
            }
        }
    }));

    return exists[0]
}
export const aptos = {
    client: aptosClient,
    getTokenMetadata
}