import { getActiveComposerWrapper } from "./elements"
import { GEMINI_SELECTOR } from "./selector"
import { getConversationList } from "./conversations"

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
    const existing = document.getElementById("retrofit-sidebar-root")

    if (existing) {
        console.log("[Mount] Existing retrofit-sidebar-root reused", existing)
        return existing
    }

    const recentSectionWrapper = document.querySelector(
        GEMINI_SELECTOR.recentSectionWrapper
    )

    if (!recentSectionWrapper) {
        console.log("[Mount] Recent section wrapper not found")
        return null
    }

    console.log(
        "[Mount] Recent section wrapper found",
        recentSectionWrapper
    )

    const mountRoot = document.createElement("div")
    mountRoot.id = "retrofit-sidebar-root"
    mountRoot.className = "retrofit-sidebar-root"

    recentSectionWrapper.prepend(mountRoot)

    console.log(
        "[Mount] Retrofit sidebar root prepended",
        mountRoot
    )

    return mountRoot
}

export function ensureConversationSlots() {
    const conversations = getConversationList();

    conversations.forEach((conv) => {
        const anchor = conv.element.querySelector(GEMINI_SELECTOR.conversationLink);
        if (!anchor) return;

        const content = anchor.querySelector(".mdc-list-item__content");
        if (!content) return;

        let slot = anchor.querySelector(".retrofit-conversation-slot");

        if (!slot) {
            slot = document.createElement("div");
            slot.className = "retrofit-conversation-slot";
            anchor.insertBefore(slot, content);
        }
    });
}

