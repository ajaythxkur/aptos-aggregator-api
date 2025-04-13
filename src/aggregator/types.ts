export type Source = "thalaswap_v2" | "liquidswap" | "thalaswap_v1";
export type Asset = {
    address: string;
    reserves: number;
    weight?: number; // for thalaswap
    rates?: number
}
export type PoolInfo = {
    poolId: string;
    poolType: string | number;
    assets: Array<Asset>
    swapFee: number;
    extraFee: number | null;
    source: Source;
    ts: number; // This is the last fetch timestamp
    amp_factor?: string;
}
export interface FoundPool extends PoolInfo {
    fromToken: Token,
    toToken: Token,
}
export type Token = {
    coinAddress?: string;
    faAddress?: string;
    decimals?: number;
}
export type Route = {
    fromToken: Token;
    toToken: Token;
    source: Source;
    amountIn: number;
    amountOut: number;
    pool_type: string | number;
}