import { getActiveComposerEditor } from "./elements"

export function insertPrompt(content: string): boolean {
    const editor = getActiveComposerEditor()

    if (!editor) {
        return false
    }

    const existing = editor.innerText.trim()

    const combined =
        existing.length > 0
            ? `${existing}\n\n${content}`
            : content

    editor.innerHTML = `<p>${escapeHTML(combined)}</p>`

    editor.dispatchEvent(
        new InputEvent("input", {
            bubbles: true,
            cancelable: true,
            inputType: "insertText",
            data: content,
        })
    )

    editor.focus()

    placeCaretAtEnd(editor)

    return true
}

function placeCaretAtEnd(element: HTMLElement) {
    const selection = window.getSelection()

    if (!selection) return

    const range = document.createRange()

    range.selectNodeContents(element)
    range.collapse(false)

    selection.removeAllRanges()
    selection.addRange(range)
}

function escapeHTML(text: string): string {
    return text
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;")
}