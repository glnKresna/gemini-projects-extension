import { Modal } from "@/shared/ui/modal/Modal"

interface PromptLibraryModalProps {
    open: boolean
    onClose: () => void
}

export function PromptLibraryModal({ open, onClose }: PromptLibraryModalProps) {
    return (
        <Modal open={open} title="Prompt Library" onClose={onClose}>
            <div className="retrofit-prompt-library-layout">
                {/* sidebar */}

                {/* main content */}
            </div>
        </Modal>
    )
}