import { TokenList } from "../models/TokenList";
import { createLogger } from "../misc/utils";
import { setTokenList } from "../cache/node-cache";
import { thalaswapV2 } from "../dexes/thalaswap_v2";
import { thalaswapV1 } from "../dexes/thalaswap_v1";
import { liquidswap } from "../dexes/liquidswap";

const logger = createLogger("poller");
async function fetchTokenList() {
    try {
        const data = await TokenList.findAll();
        setTokenList(data)
    } catch (error) {
        logger.error(error)
    }
}

async function start() {
    try {
        fetchTokenList().then(() => {
            setInterval(()=>{
                fetchTokenList()
            }, 12 * 60 * 60 * 1000)
        });

        // thalaswapV2.fetchThalaPools().then(()=>{
        //     // setInterval(()=>{
        //     //     thalaswapV2.fetchThalaPools()
        //     // }, 10000)
        // });
        
        // thalaswapV1.fetchThalaPools().then(() => {
        //     // setInterval(()=>{
        //     //     thalaswapV1.fetchThalaPools()
        //     // }, 10000)
        // });
        // Liquidswap get data initially then start fetching new pools
        // Create an api called ahead of time and fetch pools of pools like liquidswap
        // liquidswap.getData().then(() => {
        //     // setInterval(()=>{
        //     //     liquidswap.refreshData()
        //     // }, 7000)
        // });
        
    } catch (error) {
        logger.error(`Fatal error in running poller: ${error}`)
    }
}
export const poller = {
    start
}