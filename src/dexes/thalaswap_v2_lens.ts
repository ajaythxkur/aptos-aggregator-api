import { Asset, PoolInfo } from "../misc/aggregator";
import { aptos } from "../misc/aptos";
import { retrieveThalaswapV2Pools, setThalaswapV2Pools } from "../misc/cache";
import { nodeEvent } from "../misc/emitter";
import { createLogger, getAppConfig } from "../misc/utils";
import { calcOutGivenInStable, calcOutGivenInWeighted } from "@thalalabs/thalaswap-math";
import { d } from "@pontem/liquidswap-sdk/dist/tsc/utils";

const logger = createLogger("thalaswapv2");

const { thalaLensAddr } = getAppConfig()
// type AmpFactor
type Object = { inner: string }
type Option = { vec: Array<Array<string>> }

type PoolData = {
  assets_metadata: Array<Object>;
  balances: Array<string>;
  pool: Object;
  pool_type: number; // 100 for stable, 101 for weighted
  swap_fee_bps: string;
  weights_opt: Option ;// { vec: [[]]}
  amp_factor_opt: Option;
  rates_opt: Option;
}

async function fetchThalaPools() {
  try {
    logger.info(`Fetching thalaswap v2 pools at ${Date.now()}`)
    const getPoolCountValue = await aptos.client.view({
      payload: {
        function: `${thalaLensAddr}::lens::get_pool_count`,
        functionArguments: [],
        typeArguments: []
      }
    })
    const poolCount = parseInt(getPoolCountValue[0] as string);
    const batchSize = 50;
    const pages = Math.ceil(poolCount / batchSize);
    const poolData: Array<PoolData> = []
    for (let i = 0; i < pages; i++) {
      const offset = i * batchSize;
      const limit = Math.min(batchSize, poolCount - offset);

      const getPoolsPaginatedValue = await aptos.client.view({
        payload: {
          function: `${thalaLensAddr}::lens::get_pools_paginated`,
          functionArguments: [offset, limit],
          typeArguments: []
        }
      });
      poolData.push(...(getPoolsPaginatedValue[0] as PoolData[]))
    }
    const processedPools: Array<PoolInfo> = []
    for (let i = 0; i < poolData.length; i++) {
      const data = poolData[i];
      const weights = data.weights_opt.vec[0];
      const assets: Asset[] = data.assets_metadata.map((asset, index) => {
        let weight;
        if (weights && weights.length > 0) {
          weight = weights[index]
        };
        const rates_opt = data.rates_opt.vec[0];
        let rates;
        if(rates_opt && rates_opt.length > 0) {
          rates = rates_opt[index]
        }
        return {
          address: asset.inner,
          weight: weight ? Number(weight) : undefined,
          reserves: Number(data.balances[index]),
          rates: rates ? Number(rates) : undefined
        }
      });
      const amp_factor = data.amp_factor_opt.vec[0];

      processedPools.push({
        poolId: data.pool.inner,
        assets,
        poolType: data.pool_type,
        swapFee: Number(data.swap_fee_bps),
        source: "thalaswap_v2",
        extraFee: null,
        ts: Date.now(),
        amp_factor: amp_factor ? amp_factor[0] : undefined
      })
    }
    setThalaswapV2Pools(processedPools)
    logger.info(`Success fetching thalaswap v2 pools at ${Date.now()}`)

  } catch (error) {
    logger.error(error)
  }
}

async function fetchMatchingPool(fromToken: string, toToken: string) {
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
  poolType: number,
  reserveIn: number,
  reserveOut: number,
  fee: number,
  amount: number,
  weightFrom: number,
  weightTo: number,
  amp?: string,
  rates?:number[]
) {
  const balances = [reserveIn, reserveOut]
  const fromIndex = 0;
  const toIndex = 1;
  let out = 0;
  console.log({
    amount,
    fromIndex,
    toIndex,
    balances,
    amp,
    fee,
    rates
  })
  if (poolType === 101) {
    out = calcOutGivenInStable(
      amount,
      fromIndex,
      toIndex,
      balances,
      amp ? Number(amp) : 0,
      fee,
    );
  } else if (poolType === 100) {
    out = calcOutGivenInWeighted(
      balances[fromIndex],
      weightFrom,
      balances[toIndex],
      weightTo,
      amount,
      fee,
    );
  } else {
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
  }
  return d(out)
}

export const thalaswapV2 = {
  fetchThalaPools,
  fetchMatchingPool,
  getAmountOut
}