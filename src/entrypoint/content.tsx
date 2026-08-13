import { ensureComposerMount } from "@/shared/gemini/mount"
import { mountComposerApp } from "@/app/main"
import { observeGeminiComposer } from "@/shared/gemini/observer"
import { listenForBatchExecuteSessions } from "@/features/bulk-action/session"

function ensureToolbarMounted() {
    const mount = ensureComposerMount()
    if (!mount) return

    mountComposerApp(mount)
}

listenForBatchExecuteSessions()
ensureToolbarMounted()

observeGeminiComposer(() => {
    console.log("Observer fired");
    ensureToolbarMounted()
})