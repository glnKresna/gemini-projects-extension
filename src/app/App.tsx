import { ComposerToolbar } from "@/shared/ui/toolbar/ComposerToolbar";

import { ToolbarActionButton } from "@/shared/ui/buttons/toolbar-action-button/ToolbarActionButton";

export function App() {
    return (
        <ComposerToolbar>
            <ToolbarActionButton
                icon="📚"
                label="Prompt Library"
                onClick={() => console.log("Prompt Library")}
            />

            <ToolbarActionButton
                icon="✨"
                label="Prompt Optimizer"
                onClick={() => console.log("Prompt Optimizer")}
            />
        </ComposerToolbar>
    );
}