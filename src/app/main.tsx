import { createRoot, type Root } from "react-dom/client";
import { App } from "./App";
import "@/app/global.css"

const composerRoots = new WeakMap<HTMLElement, Root>()

export function mountComposerApp(container: HTMLElement) {
    const existingRoot = composerRoots.get(container)
    let renderRoot: Root

    if (existingRoot !== undefined) {
        renderRoot = existingRoot
    } else {
        const newRoot = createRoot(container)
        composerRoots.set(container, newRoot)

        renderRoot = newRoot
    }

    renderRoot.render(<App />)
}