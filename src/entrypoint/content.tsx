import { ensureComposerMount } from "@/shared/gemini/mount"
import { mountComposerApp } from "@/app/main"
import { observeGeminiComposer } from "@/shared/gemini/observer"

function ensureToolbarMounted() {
    const mount = ensureComposerMount()
    if (!mount) return

    mountComposerApp(mount)
}

ensureToolbarMounted()

observeGeminiComposer(() => {
    console.log("Observer fired");
    ensureToolbarMounted()
})