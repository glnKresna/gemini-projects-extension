// observer.ts houses the app's Mutation Observer.
// it watches Gemini's DOM for changes and notifies Retrofit when a composer is made available after the SPA changes.

import { getComposerHost } from "./composer";

export function observeGeminiComposer(onComposerAvailable: () => void) {
    // keep it simple. it will just simply notify the app
    let lastObservedComposer = !!getComposerHost();

    const observer = new MutationObserver(() => {
        const composerAvailable = Boolean(getComposerHost())

        if (composerAvailable !== lastObservedComposer) {
            if (composerAvailable) {
                onComposerAvailable()
            }

            lastObservedComposer = composerAvailable
        }
    })

    observer.observe(document.body, {
        childList: true,
        subtree: true
    })

    return () => observer.disconnect()
}