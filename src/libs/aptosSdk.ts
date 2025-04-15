import { Aptos, AptosConfig, NetworkToNetworkName } from "@aptos-labs/ts-sdk";
import { APTOS_NETWORK } from "../utils/env";
import { createLogger } from "../utils/logger";
const logger = createLogger("aptosSdk");

const network = NetworkToNetworkName[APTOS_NETWORK || "devnet"]
const aptosClient = new Aptos(
    new AptosConfig({
        network
    })
)

async function getAccountResources(
    accountAddress: string,
    limit: number = 10000
) {
    try {
        return (await aptosClient.getAccountResources({
            accountAddress,
            options: {
                limit
            }
        }))
    } catch (error) {
        logger.error(error)
    }
}

export const aptosSdk = {
    getAccountResources
}