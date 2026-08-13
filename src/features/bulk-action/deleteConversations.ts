import { getSession } from "./session"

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
    const session = getSession(DELETE_CONVERSATION_RPCID)

    if (!session) {
        throw new Error(
            "No captured session yet. Delete one chat manually through Gemini's UI first so the interceptor can capture a live 'at' token."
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

/**
 * Deletes many conversations sequentially with a small delay between each
 * call, so a partial failure doesn't take down the whole batch.
 */
export async function bulkDeleteConversations(
    conversationIds: string[],
    delayMs = 400
): Promise<{ id: string; ok: boolean; error?: string }[]> {
    const results: { id: string; ok: boolean; error?: string }[] = []

    for (const id of conversationIds) {
        try {
            await deleteConversation(id)
            results.push({ id, ok: true })
        } catch (err) {
            results.push({ id, ok: false, error: String(err) })
        }
        await new Promise((resolve) => setTimeout(resolve, delayMs))
    }

    return results
}