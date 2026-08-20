import { GEMINI_SELECTOR } from "./selector"

// ========================= Select Gemini composer =========================
export function getActiveComposerHost() {
    return document.querySelector<HTMLElement>(GEMINI_SELECTOR.composerHost)
}

export function getActiveComposerWrapper(): HTMLElement | null {
     const wrappers = Array.from(
        document.querySelectorAll<HTMLElement>(GEMINI_SELECTOR.composerWrapper)
    )
    if (wrappers.length === 0) return null

    const visibleWrapper = wrappers.find(
        (element) => element.offsetParent !== null || element.offsetWidth > 0 || element.offsetHeight > 0
    )
    return visibleWrapper || wrappers[0]
}

export function getActiveComposer() {
    return document.querySelector<HTMLElement>(GEMINI_SELECTOR.composer)
}

export function getActiveComposerEditor(): HTMLDivElement | null {
    return document.querySelector<HTMLDivElement>(
        GEMINI_SELECTOR.composerEditor
    )
}

// ========================= Select Gemini content area =========================
export function getMainContentArea() {
    return document.querySelector<HTMLElement>(GEMINI_SELECTOR.mainContentArea)
}

export function getSidebar() {
    return document.querySelector<HTMLElement>(GEMINI_SELECTOR.sidebar)
}

export function getRecentHeaderActionSlot() {
    const recentButton = document.querySelector(GEMINI_SELECTOR.recentHeader)
    const headerRow = recentButton?.closest(".expandable-section-header-row")
    return headerRow?.querySelector<HTMLElement>(GEMINI_SELECTOR.recentHeaderActions) || null
}

export function getConversationSlot(rowElement: HTMLElement) {
    const anchor = rowElement.querySelector<HTMLElement>(GEMINI_SELECTOR.conversationLink)
    if (!anchor) return null

    return anchor.querySelector<HTMLElement>(".retrofit-conversation-slot")
}