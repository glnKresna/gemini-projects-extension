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
    ) // This could be a reusable helper if other ActiveComposer functions requires this algorithm as well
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