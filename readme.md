// Todo: 
// Token examples from db
// Pool fetching interval for liquidswap too
// Cellena finance, AptosSwap, pancakeswap, cetus, sushiswap, econia, emojicoin fun, movepump, panoradex

// multihop approach chat gpt
if (existsPool(A, B)) {
    return simulateSwap(A → B);
} else {
    let bestMultihop = null;
    for (let C of candidateMidTokens) {
        if (existsPool(A, C) && existsPool(C, B)) {
            const out1 = simulateSwap(A → C, amountIn);
            const out2 = simulateSwap(C → B, out1);
            if (out2 > bestMultihop?.amountOut) {
                bestMultihop = { route: [A, C, B], amountOut: out2 };
            }
        }
    }
    return bestMultihop;
}


// greedy splitting chat gpt
let remaining = amountIn;
let usedPaths = [];

for (let path of sortedPaths) {
    const maxAffordable = poolReserve * safeRatio;
    const input = Math.min(remaining, maxAffordable);
    const output = simulate(path, input);
    usedPaths.push({ path, input, output });
    remaining -= input;
    if (remaining <= 0) break;
}
