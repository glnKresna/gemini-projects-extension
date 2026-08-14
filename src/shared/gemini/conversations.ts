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

/**
 * Scrolls the sidebar in steps, waiting for Gemini to lazy-load more chats
 * after each step, until the conversation count stops growing.
 *
 * NOTE: currently instrumented with console.debug logging to diagnose
 * premature stopping -- remove once confirmed working.
 */
export async function collectAllConversationIds(options?: {
    scrollStepPx?: number
    waitMs?: number
    maxAttempts?: number
    stableRoundsRequired?: number
}): Promise<string[]> {
    const scrollStepPx = options?.scrollStepPx ?? 800
    const waitMs = options?.waitMs ?? 1000
    const maxAttempts = options?.maxAttempts ?? 100
    const stableRoundsRequired = options?.stableRoundsRequired ?? 4

    const container = getScrollableSidebarContainer()
    if (!container) {
        console.debug("[retrofit] no scrollable container found, returning current DOM snapshot")
        return getAllConversationIds()
    }

    let previousCount = getAllConversationIds().length
    let stableRounds = 0

    for (let attempt = 0; attempt < maxAttempts && stableRounds < stableRoundsRequired; attempt++) {
        container.scrollTop += scrollStepPx
        await new Promise((resolve) => setTimeout(resolve, waitMs))

        const currentCount = getAllConversationIds().length

        if (currentCount === previousCount) {
            stableRounds++
        } else {
            stableRounds = 0
        }

        previousCount = currentCount
    }

    return getAllConversationIds()
}