import { useState } from "react"
import { ComposerToolbar } from "@/shared/ui/toolbar/ComposerToolbar"
import { ToolbarActionButton } from "@/shared/ui/buttons/toolbar-action-button/ToolbarActionButton"
import { PromptLibraryModal } from "@/features/prompt-library/components/PromptLibraryModal"

export function App() {
    const [isPromptLibraryOpen, setPromptLibraryOpen] = useState(false)

    return (
        <>
            <ComposerToolbar>
                <ToolbarActionButton
                    icon="📚"
                    label="Prompt Library"
                    onClick={() => setPromptLibraryOpen(true)}
                />

                <ToolbarActionButton
                    icon="✨"
                    label="Prompt Optimizer"
                    onClick={() => console.log("Prompt Optimizer")}
                />
            </ComposerToolbar>

            <PromptLibraryModal
                open={isPromptLibraryOpen}
                onClose={() => setPromptLibraryOpen(false)}
            />
        </>
    )
}