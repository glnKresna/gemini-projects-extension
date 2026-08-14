import { getActiveComposerWrapper } from "./elements"
import { GEMINI_SELECTOR } from "./selector"

export function ensureComposerMount(): HTMLElement | null {
    const wrapper = getActiveComposerWrapper()
    if (!wrapper) return null

    const root = wrapper.querySelector<HTMLElement>("#retrofit-composer-toolbar")
    if (root) return root

    const mountRoot = document.createElement("div")
    mountRoot.id = "retrofit-composer-toolbar"
    mountRoot.className = "retrofit-composer-root"

    wrapper.prepend(mountRoot)

    return mountRoot
}

export function ensureSidebarMount(): HTMLElement | null {
    console.log("[Mount] ensureSidebarMount()");
    
    console.log(
        "[Mount] document.querySelector(recentHeader) result:",
        document.querySelector(GEMINI_SELECTOR.recentHeader)
    );
    const existing = document.getElementById("retrofit-sidebar-root")
    if (existing) {
        console.log("[Mount] Existing retrofit-sidebar-root reused", existing);
        return existing
    }

    const recentHeader = document.querySelector(GEMINI_SELECTOR.recentHeader)
    if (!recentHeader || !recentHeader.parentElement) {
        console.log("[Mount] Recent header not found");
        return null
    }

    console.log("[Mount] Recent header found", recentHeader);

    const mountRoot = document.createElement("div")
    mountRoot.id = "retrofit-sidebar-root"
    mountRoot.className = "retrofit-sidebar-root"

    const headerRow = recentHeader.closest(".expandable-section-header-row")

    if (!headerRow) {
        console.warn("[Mount] Header row not found")
        return null
    }

    headerRow.insertAdjacentElement("afterend", mountRoot)

    console.log("[Mount] Node created and inserted", mountRoot);
    console.log("[Sidebar] mount requested");
    console.log("[Sidebar] existing root:", !!existing);
    console.log("[Sidebar] root inserted");

    return mountRoot
}