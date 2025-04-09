import { thalaswapV2 } from "../dexes/thalaswap_v2";
import { createLogger } from "./utils";
// const logger = createLogger("scheduler");

const tokenList = [
    {
        name: "AptosCoin",
        symbol: "APT",
        v1_address: "0x1::aptos_coin::AptosCoin",
        v2_address: "0xa"
    },
    {
        name: "Meow",
        symbol: "MEOW",
        v1_address: "0x24dc0c6bd0a98f31961589e6432a8038833128f7c802ba148172553987c379f::MEOW::MEOW",
        v2_address: null
    },
]


thalaswapV2.fetchThalaPools().then(()=>{
    // setInterval(()=>{
    //     thalaswap.fetchThalaPools()
    // },15000)
})