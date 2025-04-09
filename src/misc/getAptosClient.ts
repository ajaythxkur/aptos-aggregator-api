import { Aptos, AptosConfig, NetworkToNetworkName } from "@aptos-labs/ts-sdk";
import { getAppConfig } from "./utils";

const { aptosNetwork } = getAppConfig();

export function getAptosClient() {
    const aptosConfig = new AptosConfig({ network: NetworkToNetworkName[aptosNetwork]});
    return new Aptos(aptosConfig)
}