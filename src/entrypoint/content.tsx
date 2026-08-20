console.log("[Retrofit] content.tsx loaded");

import { ensureComposerMount, ensureSidebarMount, ensureConversationSlots } from "@/shared/gemini/mount"
import { mountComposerApp, mountSidebarApp } from "@/app/main"
import { observeGeminiComposer, observeGeminiSidebar } from "@/shared/gemini/observer"
import { listenForBatchExecuteSessions } from "@/shared/gemini/session"

function ensureToolbarMounted() {
    const mount = ensureComposerMount()
    if (!mount) return

    mountComposerApp(mount)
}

function ensureSidebarMounted() {
    console.log("[Content] ensureSidebarMounted()");
    ensureConversationSlots()
    const mount = ensureSidebarMount()
    if (!mount) return

    mountSidebarApp(mount)
}

listenForBatchExecuteSessions()

// Composer
ensureToolbarMounted()
observeGeminiComposer(() => {
    console.log("Composer observer fired");
    ensureToolbarMounted()
})

// Sidebar
ensureSidebarMounted()
observeGeminiSidebar(() => {
    console.log("Sidebar observer fired");
    ensureSidebarMounted()
})