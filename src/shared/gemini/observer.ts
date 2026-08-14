import { getActiveComposerWrapper } from "./elements"
import { GEMINI_SELECTOR } from "./selector"

export function observeGeminiComposer(onComposerNeedsMount: () => void) {
    function checkComposer() {
        const wrapper = getActiveComposerWrapper()
        if (!wrapper) return

        const hasToolbar = wrapper.querySelector("#retrofit-composer-toolbar")
        if (!hasToolbar) {
            onComposerNeedsMount()
        }
    }

    checkComposer()

    const observer = new MutationObserver(() => checkComposer())
    observer.observe(document.body, { childList: true, subtree: true })

    return () => observer.disconnect()
}

console.log("[Retrofit] Installing sidebar observer");

export function observeGeminiSidebar(onSidebarNeedsMount: () => void) {
    function checkSidebar() {
        console.count("[Observer] checkSidebar()");
        console.log({
            sidebar: !!document.querySelector(GEMINI_SELECTOR.sidebar),
            recent: !!document.querySelector(GEMINI_SELECTOR.recentHeader),
        });
        
        // Use recentHeader as the readiness signal instead of sidebar
        const recentHeader = document.querySelector(GEMINI_SELECTOR.recentHeader)

        if (!recentHeader) return

        // We only want to mount if our root doesn't exist yet
        const hasMount = document.getElementById("retrofit-sidebar-root")
        if (!hasMount) {
            console.log("[Observer] Calling onSidebarNeedsMount()");
            onSidebarNeedsMount()
        }
    }

    // Initial check
    checkSidebar()

    // Observe body for SPA navigation, lazy re-renders, and notebook switching
    const observer = new MutationObserver(() => checkSidebar())
    observer.observe(document.body, { childList: true, subtree: true })

    return () => observer.disconnect()
}
