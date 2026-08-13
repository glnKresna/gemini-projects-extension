// src/features/bulk-action/session.ts
import { BATCHEXECUTE_EVENT, type CapturedBatchExecute } from "@/shared/gemini/network"

const sessionCache: Record<string, CapturedBatchExecute> = {}

export function listenForBatchExecuteSessions() {
    window.addEventListener(BATCHEXECUTE_EVENT, (e) => {
        const detail = (e as CustomEvent<CapturedBatchExecute>).detail
        if (!detail?.rpcids) return
        sessionCache[detail.rpcids] = detail
    })
}

export function getSession(rpcid: string) {
    return sessionCache[rpcid]
}