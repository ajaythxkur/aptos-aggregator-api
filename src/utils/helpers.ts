export function sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms))
}
export function isMoveStruct(str: string): boolean {
    return str.includes("::");
}
