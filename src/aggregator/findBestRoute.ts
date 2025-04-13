import { retrieveTokenList } from "../cache/node-cache";
import { liquidswap } from "../dexes/liquidswap";
import { thalaswapV1 } from "../dexes/thalaswap_v1";
import { thalaswapV2 } from "../dexes/thalaswap_v2";
import { aptos } from "../misc/aptos";
import { TokenListAttributes } from "../models/TokenList";
import { findDirectRoutes } from "./findDirectRoutes";
import { findMultihopRoutes } from "./findMultihopRoutes";
import { splitAmountAcrossRoutes } from "./splitAmountAccrossRoutes";
import { FoundPool, PoolInfo, Source, Token } from "./types";

export async function findBestRoute(
    amountIn: number,
    from: string,
    to: string,
    sources: Source[],
) {
    try {
        // Step 1: fetch token list for decimals
        const tokenList = retrieveTokenList();
        // Resolve the token Coin/FA addresses and get decimals also
        const fromToken = resolveCoinAndFA(from, tokenList?.data);
        const toToken = resolveCoinAndFA(to, tokenList?.data);
        // Fetch every pool from requested resources
        const foundPools = fetchPoolsFromSource(fromToken, toToken, sources);
        // Find direct routes with pool of from and to (if exists)
        const directRoutes = findDirectRoutes(foundPools, fromToken, toToken);
        // Find the multi hop routes through a mid token
        const multihopRoutes = findMultihopRoutes(foundPools, fromToken, toToken, tokenList?.data);
        // Merge all the pools given
        const allRoutes: FoundPool[][] = [
            ...directRoutes.map(route => [route]), // wrap direct routes
            ...multihopRoutes                      // already FoundPool[][]
        ];

        if (allRoutes.length === 0) throw new Error(`Direct or multi-hop routes not found`);
        // Need to fetch the decimals of the token
        const keyValue: { [key: string]: number } = {};

        const fetchPromises: Promise<void>[] = [];

        for (let i = 0; i < allRoutes.length; i++) {
            for (let j = 0; j < allRoutes[i].length; j++) {
                const pool = allRoutes[i][j];

                const tokens: ['fromToken', 'toToken'] = ['fromToken', 'toToken'];

                for (const tokenKey of tokens) {
                    const token = pool[tokenKey];
                    if (!token.decimals) {
                        const tokenAddress = token.coinAddress ?? token.faAddress;
                        if (tokenAddress) {
                            const existing = keyValue[tokenAddress];
                            if (existing !== undefined) {
                                token.decimals = existing;
                            } else {
                                // Defer fetch and mutation to parallel batch
                                fetchPromises.push(
                                    (async () => {
                                        const metadata = await aptos.getTokenMetadata(tokenAddress);
                                        token.decimals = metadata.decimals;
                                        keyValue[tokenAddress] = metadata.decimals;
                                    })()
                                );
                            }
                        }
                    }
                }
            }
        }

        // Run all fetches in parallel
        await Promise.all(fetchPromises);

        return splitAmountAcrossRoutes(allRoutes, amountIn);
        // return splitRoutes;
    } catch (error) {
        throw new Error(`Unable to find route`)
    }
}

function isMoveStruct(str: string): boolean {
    return str.includes("::");
}

// do not return decimals for now until needed
export function resolveCoinAndFA(address: string, tokenList?: TokenListAttributes[]): Token {
    const token: Token = {
        coinAddress: isMoveStruct(address) ? address : undefined,
        faAddress: !isMoveStruct(address) ? address : undefined,
    };

    if (tokenList) {
        const exists = tokenList.find((t) => t.coinAddress === token.coinAddress || t.faAddress === token.faAddress);
        if (exists) {
            token.coinAddress = exists.coinAddress ? exists.coinAddress : undefined,
                token.faAddress = exists.faAddress ? exists.faAddress : undefined,
                token.decimals = exists.decimals
        };
    }
    return token;
}

function fetchPoolsFromSource(fromToken: Token, toToken: Token, sources: Source[]): PoolInfo[] {
    let result: Array<PoolInfo> = [];
    if (sources.includes("liquidswap") && fromToken.coinAddress && toToken.coinAddress) {
        const liquidswapPools = liquidswap.fetchMatchingPool(fromToken.coinAddress, toToken.coinAddress);
        if (liquidswapPools) result = [...result, ...liquidswapPools];
    }
    if (sources.includes("thalaswap_v2") && fromToken.faAddress && toToken.faAddress) {
        const thalaswapV2Pools = thalaswapV2.fetchMatchingPool(fromToken.faAddress, toToken.faAddress);
        if (thalaswapV2Pools) result = [...result, ...thalaswapV2Pools];
    }
    if (sources.includes("thalaswap_v1") && fromToken.coinAddress && toToken.coinAddress) {
        const thalaswapV1Pools = thalaswapV1.fetchMatchingPool(fromToken.coinAddress, toToken.coinAddress);
        if (thalaswapV1Pools) result = [...result, ...thalaswapV1Pools];
    }
    return result;
}

