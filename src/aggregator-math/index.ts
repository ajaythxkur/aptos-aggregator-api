import { Asset, ExtendedPool, Pool, Sources } from "../types/AggregatorTypes";
import { redis } from "../database/redis";
import { TokenListAttributes } from "../models/TokenList";
import { isMoveStruct } from "../utils/helpers";
import { PoolKeys } from "../utils/enums";


async function findRoutes(
    amountIn: number,
    fromToken: string,
    targetToken: string,
    sources: Sources[],
) {
    const tokenList = await getTokenList();
    const from = getCoinOrFA(tokenList, fromToken)
    const target = getCoinOrFA(tokenList, targetToken);
    const allPools = await getAllPools(sources);
    const directRoutes = findDirectRoutes(allPools, from, target);
    return directRoutes;
}


function findDirectRoutes(
    pools: Pool[],
    fromToken: Asset,
    targetToken: Asset,
) {
    const directRoutes: ExtendedPool[] = [];
      for (const pool of pools) {
        const hasFrom = pool.assets.some((a) =>
          matchesToken(a, fromToken)
        );
        const hasTo = pool.assets.some((a) =>
          matchesToken(a, targetToken)
        );
    
        if (hasFrom && hasTo) {
          directRoutes.push({...pool, fromToken, targetToken});
        }
      }
      return directRoutes;
}

async function getTokenList() {
    return (await redis.get<TokenListAttributes[]>("TOKEN_LIST"))
}

function getCoinOrFA(tokenList: TokenListAttributes[] | null, address: string): Asset {
    const token = {
        coinAddress: isMoveStruct(address) ? address : undefined,
        faAddress: !isMoveStruct(address) ? address : undefined,
    };

    if (tokenList) {
        const exists = tokenList.find((t) => t.coinAddress === token.coinAddress || t.faAddress === token.faAddress);
        console.log({exists})
        if (exists) {
            token.coinAddress = exists.coinAddress ? exists.coinAddress : undefined;
            token.faAddress = exists.faAddress ? exists.faAddress : undefined;
        }
    }
    return token;
}

async function getAllPools(sources: Sources[]) {
    let result:Pool[] = [];
    if(sources.includes("liquidswap")) {
        const data = await redis.get<Pool[]>(PoolKeys.LIQUIDSWAP_POOLS)
        if(data) result.push(...data)
    }
    if(sources.includes("liquidswap_v5")) {
        const data = await redis.get<Pool[]>(PoolKeys.LIQUIDSWAP_V5_POOLS)
        if(data) result.push(...data)
    }
    if(sources.includes("thalaswap_v1")) {
        const data = await redis.get<Pool[]>(PoolKeys.THALASWAP_V1_POOLS)
        if(data) result.push(...data)
    }
    if(sources.includes("thalaswap_v2")) {
        const data = await redis.get<Pool[]>(PoolKeys.THALASWAP_V2_POOLS)
        if(data) result.push(...data)
    }
    return result
}

function matchesToken(address: string, asset: Asset) {
  return address === asset.coinAddress || address === asset.coinAddress;
}

export const agMath = {
    findRoutes,
    findDirectRoutes
}