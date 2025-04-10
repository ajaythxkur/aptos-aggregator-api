
export const DEBUG_MODE = process.env.DEBUG_MODE == "true";

export function createLogger(name: string) {
    return {
        debug: (...args: any[]) => {
            if (DEBUG_MODE) {
                console.log(`[${name}] DEBUG:`, ...args.map(arg =>
                    typeof arg === 'bigint' ? arg.toString() : arg
                ))
            }
        },
        info: (...args: any[]) => {
            if (DEBUG_MODE) {
                console.log(`[${name}] INFO:`, ...args.map(arg =>
                    typeof arg === 'bigint' ? arg.toString() : arg
                ))
            }
        },
        warn: (...args: any[]) => {
            if (DEBUG_MODE) {
                console.log(`[${name}] WARN:`, ...args.map(arg =>
                    typeof arg === 'bigint' ? arg.toString() : arg
                ))
            }
        },
        error: (...args: any[]) => {
            if (DEBUG_MODE) {
                console.log(`[${name}] ERROR:`, ...args.map(arg =>
                    typeof arg === 'bigint' ? arg.toString() : arg
                ))
            }
        }
    }
}

export function sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms))
}

export function getAppConfig() {
    // update with testnet
    const config = {
        nodeUrl: "https://fullnode.mainnet.aptoslabs.com/v1",
        thalaResourceAddr: "",
        thalaResourceV2Addr: "",
        thalaMultiRouterAddr: "",
        thalaLensAddr: "0xeeadd07bb5e307ea3b3fb312bea4d1876526e63b9d00c3d09acca6d3744eecea",
        aptosNetwork: "mainnet"
    }
    if(process.env.AGGREGATOR_MODE === "production") {
        config.nodeUrl = "https://fullnode.mainnet.aptoslabs.com/v1";
        config.thalaLensAddr = "0xeeadd07bb5e307ea3b3fb312bea4d1876526e63b9d00c3d09acca6d3744eecea";
        config.aptosNetwork = "mainnet";
    }
    return config;
}

export function pow_10(degree: number) {
    return Math.pow(10, degree)
}