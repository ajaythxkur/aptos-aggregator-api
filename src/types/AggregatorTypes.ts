export type Chain = "aptos" | "movement" | "supra";
export type PoolType = "stable" | "uncorrelated" | "Metastable" | "Weighted" | "Stable";
export type Pool = {
    poolId: string;
    assets: string[];
    poolType: PoolType;
    reserves: number[];
    fee: number;
    // Means decimals are applied or not
    isScaledDown: boolean;
    source: Sources;
    daoFee?: number;
    locked?: boolean;
    scales?: number[];
    weights?: number[];
    decimals?: number[];
    amp?: number;
}
export interface ExtendedPool extends Pool {
  fromToken: Asset;
  targetToken: Asset;
}
export type Sources = "liquidswap" | "liquidswap_v5" | "thalaswap_v1" | "thalaswap_v2" 
export type Asset = { 
  coinAddress?: string;
  faAddress?: string;
}