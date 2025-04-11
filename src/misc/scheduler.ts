import { thalaswapV1 } from "../dexes/thalaswap_v1";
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
    // Fetch every -- seconds
})

thalaswapV1.fetchThalaPools().then(() => {
    // setInterval(()=>{
    //     thalaswapV1.fetchThalaPools()
    // },15000)
})