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

let activeContentContainer: HTMLElement | null = null;
let contentObserver: MutationObserver | null = null;

function attachContentObserver(container: HTMLElement, onSidebarNeedsMount: () => void) {
    if (activeContentContainer === container) {
        return;
    }

    if (contentObserver) {
        contentObserver.disconnect();
    }

    activeContentContainer = container;

    contentObserver = new MutationObserver((mutations) => {
        let hasRelevantMutation = false;

        for (const mutation of mutations) {
            if (mutation.type === "childList") {
                for (let i = 0; i < mutation.addedNodes.length; i++) {
                    const node = mutation.addedNodes[i];
                    if (node instanceof HTMLElement) {
                        if (
                            node.matches(GEMINI_SELECTOR.conversationItem) ||
                            node.querySelector(GEMINI_SELECTOR.conversationItem)
                        ) {
                            hasRelevantMutation = true;
                            break;
                        }
                    }
                }

                if (hasRelevantMutation) break;

                for (let i = 0; i < mutation.removedNodes.length; i++) {
                    const node = mutation.removedNodes[i];
                    if (node instanceof HTMLElement) {
                        if (
                            node.matches(GEMINI_SELECTOR.conversationItem) ||
                            node.querySelector(GEMINI_SELECTOR.conversationItem)
                        ) {
                            hasRelevantMutation = true;
                            break;
                        }
                    }
                }

                if (hasRelevantMutation) break;
            }
        }

        if (hasRelevantMutation) {
            onSidebarNeedsMount();
        }
    });

    contentObserver.observe(container, { childList: true, subtree: true });
    
    // Trigger initial reconciliation for this new container
    const hasMount = document.getElementById("retrofit-sidebar-root");
    if (!hasMount) {
        onSidebarNeedsMount();
    }
}

export function observeGeminiSidebar(onSidebarNeedsMount: () => void) {
    function checkSidebar() {
        const recentHeader = document.querySelector(GEMINI_SELECTOR.recentHeader);
        if (!recentHeader) {
            if (activeContentContainer) {
                contentObserver?.disconnect();
                activeContentContainer = null;
                contentObserver = null;
            }
            return;
        }

        const contentId = recentHeader.getAttribute("aria-controls");
        if (!contentId) return;

        const container = document.getElementById(contentId);
        if (container) {
            attachContentObserver(container, onSidebarNeedsMount);
        } else {
            if (activeContentContainer) {
                contentObserver?.disconnect();
                activeContentContainer = null;
                contentObserver = null;
            }
        }
    }

    // Initial check
    checkSidebar()

    // Observe body for SPA navigation
    const observer = new MutationObserver(() => checkSidebar())
    observer.observe(document.body, { childList: true, subtree: true })

    return () => {
        observer.disconnect();
        if (contentObserver) {
            contentObserver.disconnect();
            activeContentContainer = null;
            contentObserver = null;
        }
    }
}
