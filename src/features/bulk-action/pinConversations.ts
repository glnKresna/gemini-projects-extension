import { getSession } from "@/shared/gemini/session"
import type { ConversationListEntry } from "@/shared/gemini/conversations"

const DELAY_BETWEEN_CHUNKS = 300 // ms
const MAX_CONCURRENCY = 5

function chunkArray<T>(array: T[], size: number): T[][] {
    const chunks: T[][] = []
    for (let i = 0; i < array.length; i += size) {
        chunks.push(array.slice(i, i + size))
    }
    return chunks
}

export async function bulkPinConversations(
    entries: ConversationListEntry[],
    isPinned: boolean,
    onProgress?: (completedCount: number, totalCount: number) => void,
    onSuccess?: (entry: ConversationListEntry) => void
) {
    const RPC_ID = "MUAZcd"
    const session = getSession()

    if (!session || !session.at || !session.fsid) {
        console.error(`[retrofit] Cannot bulk pin: Missing network session for ${RPC_ID}`)
        return
    }

    const atToken = session.at
    const fsid = session.fsid
    const bl = session.bl || ""
    const url = session.url || ""

    const totalCount = entries.length
    let completedCount = 0

    const chunks = chunkArray(entries, MAX_CONCURRENCY)

    for (let i = 0; i < chunks.length; i++) {
        const chunk = chunks[i]

        await Promise.all(
            chunk.map(async (entry) => {
                const pinValue = isPinned ? 1 : 0
                
                // Construct the inner request data safely
                const innerReqData = [
                    null,
                    [["title", "pinned"]],
                    [entry.id, entry.title, pinValue]
                ]
                const innerReq = JSON.stringify(innerReqData)
                const freqArray = [[[RPC_ID, innerReq, null, "generic"]]]

                const body = new URLSearchParams()
                body.append("f.req", JSON.stringify(freqArray))
                body.append("at", atToken)

                try {
                    const response = await fetch(`${url}?rpcids=${RPC_ID}&f.sid=${fsid}&bl=${bl}`, {
                        method: "POST",
                        headers: { "Content-Type": "application/x-www-form-urlencoded;charset=utf-8" },
                        body: body.toString()
                    })

                    if (response.ok) {
                        onSuccess?.(entry)
                    } else {
                        console.error(`[retrofit] Failed to pin ${entry.id}:`, response.status)
                    }
                } catch (error) {
                    console.error(`[retrofit] Network error pinning ${entry.id}:`, error)
                } finally {
                    completedCount++
                    onProgress?.(completedCount, totalCount)
                }
            })
        )

        // Wait between chunks to avoid rate limiting
        if (i < chunks.length - 1) {
            await new Promise(resolve => setTimeout(resolve, DELAY_BETWEEN_CHUNKS))
        }
    }
}
