import { getActiveComposerWrapper } from "./composer";

export function observeGeminiComposer(onComposerNeedsMount: () => void) {
    function checkComposer() {
        const wrapper = getActiveComposerWrapper();
        if (!wrapper) return;

        const hasToolbar = wrapper.querySelector("#retrofit-composer-toolbar");
        if (!hasToolbar) {
            onComposerNeedsMount();
        }
    }

    checkComposer();

    const observer = new MutationObserver(() => checkComposer());
    observer.observe(document.body, { childList: true, subtree: true });

    return () => observer.disconnect();
}
