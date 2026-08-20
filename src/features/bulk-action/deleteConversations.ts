import { getSession } from "@/shared/gemini/session"

const DELETE_CONVERSATION_RPCID = "GzXR5e"

/**
 * Replays Gemini's own BardFrontendService.DeleteConversation call for a
 * single conversation, using session params (at / f.sid / bl) captured
 * live from a real request the page already made.
 *
 * Confirmed request shape (captured 2026-08-13):
 *   f.req = [[["GzXR5e","[\"c_<id>\"]",null,"generic"]]]
 */
export async function deleteConversation(conversationId: string): Promise<void> {
    const session = getSession()

    if (!session) {
        throw new Error(
            "No active session found. Please wait for the page to finish loading before attempting bulk actions."
        )
    }

    const fReq = JSON.stringify([[[DELETE_CONVERSATION_RPCID, JSON.stringify([conversationId]), null, "generic"]]])

    const params = new URLSearchParams({
        rpcids: DELETE_CONVERSATION_RPCID,
        "source-path": session.sourcePath ?? "/app",
        "f.sid": session.fsid ?? "",
        bl: session.bl ?? "",
        _reqid: String(Number(session.reqid ?? 0) + Math.floor(Math.random() * 1000)),
        rt: session.rt ?? "c",
    })

    const body = new URLSearchParams({
        "f.req": fReq,
        at: session.at ?? "",
    })

    const res = await fetch(`${session.url}?${params.toString()}`, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded;charset=utf-8" },
        credentials: "include",
        body,
    })

    if (!res.ok) {
        throw new Error(`Delete request failed with status ${res.status}`)
    }
    // Response body is just [] on success — nothing further to parse.
}

export interface BulkDeleteOptions {
    concurrency?: number
    delayMs?: number
    onProgress?: (completed: number, total: number) => void
    onSuccess?: (id: string) => void
}

/**
 * Deletes many conversations concurrently in small chunks to speed up processing
 * while maintaining a delay between chunks to avoid rate limiting.
 */
export async function bulkDeleteConversations(
    conversationIds: string[],
    options: BulkDeleteOptions = {}
): Promise<{ id: string; ok: boolean; error?: string }[]> {
    const concurrency = options.concurrency ?? 5
    const delayMs = options.delayMs ?? 300
    const results: { id: string; ok: boolean; error?: string }[] = []
    
    let completedCount = 0

    for (let i = 0; i < conversationIds.length; i += concurrency) {
        const chunk = conversationIds.slice(i, i + concurrency)
        
        await Promise.all(
            chunk.map(async (id) => {
                try {
                    await deleteConversation(id)
                    results.push({ id, ok: true })
                    options.onSuccess?.(id)
                } catch (err) {
                    results.push({ id, ok: false, error: String(err) })
                } finally {
                    completedCount++
                }
            })
        )
        
        options.onProgress?.(completedCount, conversationIds.length)

        // Wait before the next chunk if there are more chats left
        if (i + concurrency < conversationIds.length) {
            await new Promise((resolve) => setTimeout(resolve, delayMs))
        }
    }

    return results
}