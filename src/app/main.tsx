import { createRoot, type Root } from "react-dom/client";
import { App } from "./App";
import { SidebarApp } from "./SidebarApp";
import "@/app/global.css"

const composerRoots = new WeakMap<HTMLElement, Root>()
const sidebarRoots = new WeakMap<HTMLElement, Root>()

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

let sidebarUpdateVersion = 0

export function mountSidebarApp(container: HTMLElement) {
    console.log("[Mount] mountSidebarApp()");
    console.log("[Mount] mountSidebarApp called with container", container);
    const existingRoot = sidebarRoots.get(container)
    let renderRoot: Root

    if (existingRoot !== undefined) {
        console.log("[Mount] Sidebar React root already exists for this container, skipping createRoot");
        renderRoot = existingRoot
    } else {
        console.log("[Mount] Creating new Sidebar React root");
        const newRoot = createRoot(container)
        sidebarRoots.set(container, newRoot)

        renderRoot = newRoot
    }

    sidebarUpdateVersion++
    renderRoot.render(<SidebarApp version={sidebarUpdateVersion} />)
}