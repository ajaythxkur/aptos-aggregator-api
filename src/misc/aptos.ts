import { EntryFunctionArgumentTypes, SimpleEntryFunctionArgumentTypes, TypeArgument } from "@aptos-labs/ts-sdk";
import { getAptosClient } from "./getAptosClient";
import { createLogger } from "./utils";

const logger = createLogger("aptos")

const aptosClient = getAptosClient();

export const aptos = {
    client: aptosClient
}