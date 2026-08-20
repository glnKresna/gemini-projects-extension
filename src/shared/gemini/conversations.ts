import { GEMINI_SELECTOR } from "./selector"

export interface ConversationListEntry {
    id: string
    title: string
    element: HTMLElement
}

/**
 * Extracts a conversation's c_... ID from its <a> element.
 *
 * Prefers the jslog attribute, since it already contains the fully
 * prefixed ID (e.g. "c_0465b257d85cafba") exactly as required by
 * DeleteConversation's f.req payload. Falls back to the href, which
 * omits the "c_" prefix and needs it re-added.
 *
 * Example jslog fragment:
 *   BardVeMetadataKey:[null,null,null,null,null,null,null,["c_0465b257d85cafba",null,0,0]]
 */
function extractConversationId(anchor: HTMLAnchorElement): string | null {
    const jslog = anchor.getAttribute("jslog")
    if (jslog) {
        const match = jslog.match(/"(c_[0-9a-f]+)"/)
        if (match) return match[1]
    }

    const href = anchor.getAttribute("href")
    if (href) {
        const match = href.match(/\/app\/([0-9a-f]+)/)
        if (match) return `c_${match[1]}`
    }

    return null
}

/**
 * Returns every conversation currently rendered in the sidebar, with its
 * ID, visible title, and the underlying DOM element (useful later for
 * attaching selection checkboxes).
 *
 * Only returns what's currently mounted in the DOM -- Gemini's sidebar is
 * a virtualized/lazy list for large histories, so this may not include
 * every conversation the user has if they haven't scrolled through them.
 */
export function getConversationList(): ConversationListEntry[] {
    const recentButton = document.querySelector(GEMINI_SELECTOR.recentHeader)
    if (!recentButton) return []

    const contentId = recentButton.getAttribute("aria-controls")
    if (!contentId) return []

    const recentContent = document.getElementById(contentId)
    if (!recentContent) return []

    const items = recentContent.querySelectorAll<HTMLElement>(GEMINI_SELECTOR.conversationItem)

    const entries: ConversationListEntry[] = []

    items.forEach((item) => {
        const anchor = item.querySelector<HTMLAnchorElement>(GEMINI_SELECTOR.conversationLink)
        if (!anchor) return

        const id = extractConversationId(anchor)
        if (!id) return

        const title = anchor.getAttribute("aria-label") ?? ""
        
        console.log("[BulkAction] title:", title, "id:", id);

        entries.push({ id, title, element: item })
    })

    return entries
}

/** Just the IDs, for quick use with bulkDeleteConversations(). */
export function getAllConversationIds(): string[] {
    return getConversationList().map((entry) => entry.id)
}

function getScrollableSidebarContainer(): HTMLElement | null {
    // The sidebar itself may not be the scrolling element -- Angular Material
    // often wraps the actual list in an inner scroll container (possibly a
    // CDK virtual-scroll viewport). Walk up from a known conversation item
    // to find whichever ancestor actually scrolls.
    const anyItem = document.querySelector<HTMLElement>(GEMINI_SELECTOR.conversationItem)
    if (!anyItem) return null

    let node: HTMLElement | null = anyItem
    while (node) {
        const style = window.getComputedStyle(node)
        const canScroll =
            (style.overflowY === "auto" || style.overflowY === "scroll") &&
            node.scrollHeight > node.clientHeight

        if (canScroll) return node
        node = node.parentElement
    }

    return null
}

import { getSession } from "@/shared/gemini/session"

/**
 * Fetches the user's entire conversation history directly from the backend using
 * the intercepted batchexecute session for `MaZiqc`.
 *
 * Scrapes the IDs silently and quickly without scrolling the DOM.
 */
export async function collectAllConversationIds(options?: {
    batchSize?: number
}): Promise<string[]> {
    const batchSize = options?.batchSize ?? 250
    const RPC_ID = "MaZiqc"
    const session = getSession(RPC_ID)
    
    if (!session || !session.at || !session.fsid) {
        console.warn("[retrofit] No network session captured for", RPC_ID, "falling back to visible DOM IDs")
        return getAllConversationIds()
    }

    const allIds: string[] = []
    let nextPageToken: string | null = null

    try {
        while (true) {
            // Construct payload: [batchSize, token, [0, null, 1]]
            const tokenStr = nextPageToken ? `"${nextPageToken}"` : "null"
            const innerReq = `[${batchSize},${tokenStr},[0,null,1]]`
            const freqArray = [[[RPC_ID, innerReq, null, "generic"]]]

            const body = new URLSearchParams()
            body.append("f.req", JSON.stringify(freqArray))
            body.append("at", session.at)

            const response = await fetch(`${session.url}?rpcids=${RPC_ID}&f.sid=${session.fsid}&bl=${session.bl || ""}`, {
                method: "POST",
                headers: { "Content-Type": "application/x-www-form-urlencoded;charset=utf-8" },
                body: body.toString()
            })

            if (!response.ok) {
                console.error("[retrofit] Failed to fetch conversations:", response.status)
                break
            }

            const text = await response.text()

            // Extract all c_ IDs
            const idMatches = [...text.matchAll(/\\"(c_[0-9a-f]+)\\"/g)]
            idMatches.forEach(m => allIds.push(m[1]))

            // Look for the next page token.
            // When there are more pages, the JSON starts with: ["TOKEN_HERE", null, [["c_...
            // It will be stringified inside the response string.
            // Example: "[\"tCvQFAULwkozRwYz...\",null,[[\"c_"
            const tokenMatch = text.match(/"\[\\"([A-Za-z0-9+/=_-]+)\\",null,\[\[\\"c_/)
            if (!tokenMatch || !tokenMatch[1]) {
                break
            }
            nextPageToken = tokenMatch[1]
        }
    } catch (err) {
        console.error("[retrofit] Error during API bulk fetch:", err)
    }

    // Deduplicate just in case
    return Array.from(new Set(allIds))
}