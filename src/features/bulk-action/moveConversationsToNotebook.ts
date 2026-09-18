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

export interface BulkMoveOptions {
    onProgress?: (completedCount: number, totalCount: number) => void
    onSuccess?: (entry: ConversationListEntry) => void
}

/**
 * Moves multiple conversations to a target Gemini Notebook resource ("notebooks/<uuid>").
 * Uses RPC ID MUAZcd with fields ["bot_id", "bot_project_metadata"].
 */
export async function bulkMoveConversationsToNotebook(
    entries: ConversationListEntry[],
    notebookId: string,
    options?: BulkMoveOptions
): Promise<void> {
    const RPC_ID = "MUAZcd"
    const session = getSession()

    if (!session || !session.at || !session.fsid) {
        console.error(`[retrofit] Cannot bulk move: Missing network session for ${RPC_ID}`)
        throw new Error("No active session found for bulk move.")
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
                // Ensure conversation ID has prefix "c_" if needed or as passed
                const conversationId = entry.id.startsWith("c_") ? entry.id : `c_${entry.id}`
                // Ensure target notebook resource format is "notebooks/<uuid>"
                const targetNotebook = notebookId.startsWith("notebooks/") ? notebookId : `notebooks/${notebookId}`

                // Exact array structure for MUAZcd:
                // [null, [["bot_id", "bot_project_metadata"]], [convId, null×6, "notebooks/<uuid>", null×5, [2]]]
                const innerReqData = [
                    null,
                    [["bot_id", "bot_project_metadata"]],
                    [
                        conversationId, // slot 0
                        null,
                        null,
                        null,
                        null,
                        null,
                        null, // slots 1-6
                        targetNotebook, // slot 7
                        null,
                        null,
                        null,
                        null,
                        null, // slots 8-12
                        [2] // slot 13
                    ]
                ]

                const innerReq = JSON.stringify(innerReqData)
                const freqArray = [[[RPC_ID, innerReq, null, "generic"]]]

                const body = new URLSearchParams()
                body.append("f.req", JSON.stringify(freqArray))
                body.append("at", atToken)

                let retries = 2
                let delay = 1000

                while (retries >= 0) {
                    try {
                        const response = await fetch(`${url}?rpcids=${RPC_ID}&f.sid=${fsid}&bl=${bl}`, {
                            method: "POST",
                            headers: { "Content-Type": "application/x-www-form-urlencoded;charset=utf-8" },
                            body: body.toString()
                        })

                        if (response.ok) {
                            options?.onSuccess?.(entry)
                            break
                        } else if (response.status === 429 && retries > 0) {
                            console.warn(`[retrofit] Rate limited (429) moving ${entry.id}. Retrying in ${delay}ms...`)
                            await new Promise((res) => setTimeout(res, delay))
                            delay *= 2
                            retries--
                        } else {
                            console.error(`[retrofit] Failed to move ${entry.id} to ${targetNotebook}:`, response.status)
                            break
                        }
                    } catch (error) {
                        if (retries > 0) {
                            await new Promise((res) => setTimeout(res, delay))
                            delay *= 2
                            retries--
                        } else {
                            console.error(`[retrofit] Network error moving ${entry.id}:`, error)
                            break
                        }
                    }
                }

                completedCount++
                options?.onProgress?.(completedCount, totalCount)
            })
        )

        // Wait between chunks to avoid rate limiting
        if (i < chunks.length - 1) {
            await new Promise((resolve) => setTimeout(resolve, DELAY_BETWEEN_CHUNKS))
        }
    }
}
