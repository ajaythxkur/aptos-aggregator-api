import { aptos } from "../misc/aptos";
import { retrieveThalaswapV2Pools, setThalaswapV2Pools } from "../misc/cache";
import { createLogger, getAppConfig } from "../misc/utils";

const logger = createLogger("thalaswap");

const { thalaLensAddr } = getAppConfig()
const BPS_BASE = 10000;
// type AmpFactor
type Object = { inner: string }
type Weight = { vec: Array<Array<string>> }

type PoolData = {
  assets_metadata: Array<Object>,
  balances: Array<string>,
  pool: Object,
  pool_type: number, // 100 for stable, 101 for weighted
  swap_fee_bps: string,
  weights_opt: Weight // { vec: [[]]}
}

export type ProcessedPool = {
  poolId: string;
  tokens: Array<{ asset: string, weight: string, balance: string }>,
  swapFeeBps: number;
  poolType: number;
  bpsBase: number;
  ts: number;
}
async function fetchThalaPools() {
  try {
      logger.info(`Fetching thalaswap pools at ${Date.now()}`)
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
      for(let i=0; i<pages; i++) {
        const offset = i * batchSize;
        const limit = Math.min(batchSize, poolCount - offset); 

        const getPoolsPaginatedValue = await aptos.client.view({
          payload: {
            function: `${thalaLensAddr}::lens::get_pools_paginated`,
            functionArguments: [offset, limit],
            typeArguments: []
          }
        });
        poolData.push(...(getPoolsPaginatedValue[0] as PoolData[]) )
      }
      const processedPools: Array<ProcessedPool> = []
      for(let i=0; i<poolData.length; i++){
        const data = poolData[i];
        const weights = data.weights_opt.vec[0];
        const tokens = data.assets_metadata.map((asset, index) => {
          let weight = "";
          if(weights && weights.length > 0) {
            weight = weights[0]
          };
          return  {
            asset: asset.inner,
            weight,
            balance: data.balances[index]
          }
        });
        processedPools.push({
          poolId: data.pool.inner,
          tokens,
          poolType: data.pool_type,
          swapFeeBps: Number(data.swap_fee_bps),
          bpsBase: BPS_BASE,
          ts: Date.now(),
        })
      }
      setThalaswapV2Pools(processedPools)
  } catch (error) {
      logger.error(error)
  }
}

function getSwapOutput(
  dx: number, 
  x: number,
  y: number, 
  feeBps: number,
  bpsBase: number
): number {
  const dxAfterFee = (dx * (bpsBase - feeBps)) / bpsBase;
  const dy = (y * dxAfterFee) / (x + dxAfterFee);
  return Math.floor(dy); // Integer output
}

const main = async() => {
  const pool = {
    poolId: '0x53722336ca1404ef54cc5a379ff20f3a9a09b2d0234fcde796cd110d880a9f2b',
    tokens: [
      { asset: '0xa', weight: '50', balance: '10030' },
      {
        asset: '0xaef6a8c3182e076db72d64324617114cacf9a52f28325edc10b483f7f05da0e7',
        weight: '50',
        balance: '10034'
      }
    ],
    poolType: 101,
    swapFeeBps: 5,
    feeScale: BPS_BASE
  }

  console.log({ my: getSwapOutput(1, Number(pool.tokens[0].balance), Number(pool.tokens[1].balance), pool.swapFeeBps, pool.feeScale)})


}

main()

async function getPoolsInfoByTokens(fromToken: string, toToken: string) {
    try {
        const poolData = retrieveThalaswapV2Pools();
        if(poolData) {
            const { pools } = poolData;
            const matchingPools = pools.filter((pool: any) => {
                if (!pool.assets || pool.assets.length < 2) return false;
            
                const assetSymbols = pool.assets.map((a: any) => a.asset.toLowerCase());
            
                return (
                    assetSymbols.includes(fromToken.toLowerCase()) &&
                    assetSymbols.includes(toToken.toLowerCase())
                );
            });
            if(matchingPools.length == 0) {
                // fetch the pool for the next time
            }
            return matchingPools;
        }
    } catch (error) {
        logger.error(error)
    }
}

export const thalaswapV2 = {
    fetchThalaPools
}