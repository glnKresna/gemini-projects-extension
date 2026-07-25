import { ensureComposerMount } from "@/shared/gemini/mount"
import { App } from "@/app/App"
import { mountComposerApp } from "@/app/main"
import { observeGeminiComposer } from "@/shared/gemini/observer"

console.log("Retrofit content script loaded");

function ensureToolbarMounted() {
    console.log("ensureToolbarMounted called")
    const mount = ensureComposerMount()
    console.log("mount: ", mount)

    if (!mount) return

    mountComposerApp(mount)
}

ensureToolbarMounted()

observeGeminiComposer(() => {
    console.log("Observer fired");
    ensureToolbarMounted()
})