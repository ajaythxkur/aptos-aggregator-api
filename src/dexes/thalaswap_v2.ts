import { createLogger, getAppConfig } from "../misc/utils";
import { ThalaswapRouter } from "@thalalabs/router-sdk";
import { NetworkToNetworkName } from "@aptos-labs/ts-sdk";
import { nodeEvent } from "../misc/emitter";
import { calcOutGivenInStable, calcOutGivenInWeighted } from "@thalalabs/thalaswap-math";
import { d } from "@pontem/liquidswap-sdk/dist/tsc/utils";
import { Asset, PoolInfo } from "../aggregator/types";
import { retrieveThalaswapV2Pools, setThalaswapV2Pools } from "../cache/node-cache";

const logger = createLogger("thalaswapv1");

const { 
    thalaResourceAddr,
    thalaResourceV2Addr,
    thalaMultiRouterAddr,
    aptosNetwork,
    nodeUrl,
    thalaLensAddr
} = getAppConfig()

const router = new ThalaswapRouter({
    network: NetworkToNetworkName[aptosNetwork],
    fullnode: nodeUrl,
    resourceAddress:
      thalaResourceAddr,
    v2ResourceAddress:
      thalaResourceV2Addr,
    multirouterAddress:
      thalaMultiRouterAddr,
      v2LensAddress: thalaLensAddr
  });

async function fetchThalaPools() {
  try {
    logger.info(`Fetching thalaswap v2 pools at ${Date.now()}`)
    const poolData = await router.client.getV2Pools();
    const processedPools: PoolInfo[] = [];
    for(let i=0; i<poolData.length; i++) {
        const pool = poolData[i] as any;
        const maxAsset = 5;
        const assets: Asset[] = [];

        for (let j = 0; j <= maxAsset; j++) {
            const assetKey = `asset${j}`;
            const balanceKey = `balance${j}`;
    
            if (pool[assetKey]) {
                assets.push({
                    address: pool[assetKey].address,
                    reserves: pool[balanceKey] ?? 0,
                    weight: pool.weights?.[j] ?? undefined,
                    rates: pool.rates?.[j] ?? undefined
                });
            }
        }
        processedPools.push({
            poolId: pool.lptAddress,
            poolType: pool.poolType,
            assets,
            swapFee: pool.swapFee,
            extraFee: null,
            source: pool.isV2 ? "thalaswap_v2" : "thalaswap_v1",
            ts: Date.now(),
            amp_factor: pool.amp?.toString(),
        });
    }
    setThalaswapV2Pools(processedPools)
    logger.info(`Success fetching thalaswap v2 pools at ${Date.now()}`)
  } catch (error) {
    logger.error(error)
  }
}

function fetchMatchingPool(fromToken: string, toToken: string) {
  try {
    const poolData = retrieveThalaswapV2Pools();
    if (poolData) {
      const { pools } = poolData;
      const matchingPools = pools.filter((pool: PoolInfo) => {
        if (!pool.assets || pool.assets.length < 2) return false;

        const assetSymbols = pool.assets.map((a: Asset) => a.address.toLowerCase());

        return (
          assetSymbols.includes(fromToken.toLowerCase()) &&
          assetSymbols.includes(toToken.toLowerCase())
        );
      });
      return matchingPools;
    } else {
      nodeEvent.emit("THALASWAP_V2_POOL_FETCH")
    }
  } catch (error) {
    logger.error(error)
  }
}


function getAmountOut(
    poolType: string,
    reserveIn: number,
    reserveOut: number,
    fee: number,
    amount: number,
    weightFrom: number,
    weightTo: number,
    amp?: string,
    rates?: number[]
  ) {
    const balances = [reserveIn, reserveOut]
    const fromIndex = 0;
    const toIndex = 1;
    let out = 0;
    if (poolType === "Stable") {
      out = calcOutGivenInStable(
        amount,
        fromIndex,
        toIndex,
        balances,
        amp ? Number(amp) : 0,
        fee,
      );
    } else if (poolType === "Metastable") {
      if(!rates) throw new Error('Rates not given for metastable pool');
      
      out = (
        calcOutGivenInStable(
          amount * rates[fromIndex],
          fromIndex,
          toIndex,
          balances.map((b, i) => b * rates[i]),
          amp ? Number(amp) : 0,
          fee,
        ) / rates[toIndex]
      );
    } else if (poolType === "Weighted") {
      out = calcOutGivenInWeighted(
        balances[fromIndex],
        weightFrom,
        balances[toIndex],
        weightTo,
        amount,
        fee,
      );
    } else {
      throw new Error("Invalid pool type");
    }
    
    return d(out)
  }
export const thalaswapV2 = {
  fetchThalaPools,
  fetchMatchingPool,
  getAmountOut
}