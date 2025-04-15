import { event } from "../utils/events"
import { PoolKeys } from "../utils/enums"
(()=>{
    event.emit(PoolKeys.LIQUIDSWAP_POOLS);
    event.emit(PoolKeys.LIQUIDSWAP_V5_POOLS);
    event.emit(PoolKeys.THALASWAP_V1_POOLS);
    event.emit(PoolKeys.THALASWAP_V2_POOLS);
    event.emit("TOKEN_LIST");
})()