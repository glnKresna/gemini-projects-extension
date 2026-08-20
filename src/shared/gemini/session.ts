import { BATCHEXECUTE_EVENT, type CapturedBatchExecute } from "@/shared/gemini/network"

let activeSession: CapturedBatchExecute | null = null

export function listenForBatchExecuteSessions() {
    window.addEventListener(BATCHEXECUTE_EVENT, (e) => {
        const detail = (e as CustomEvent<CapturedBatchExecute>).detail
        if (!detail) return
        activeSession = detail
    })
}

export function getSession() {
    return activeSession
}

