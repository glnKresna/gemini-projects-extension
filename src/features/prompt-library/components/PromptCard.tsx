import { useState } from "react"
import { Modal } from "@/shared/ui/modal/Modal"
import "../styles/PromptCard.css"

export type PromptCardProps = {
    title: string
    preview: string
    variant: "template" | "custom"
    onDelete?: () => void
    onUse?: () => void
}

export function PromptCard({ title, preview, variant, onDelete, onUse }: PromptCardProps) {
    const [isConfirmOpen, setIsConfirmOpen] = useState(false)

    const handleDeleteClick = () => {
        setIsConfirmOpen(true)
    }

    const handleConfirmDelete = () => {
        setIsConfirmOpen(false)
        if (onDelete) onDelete()
    }

    return (
        <>
        <div className={`retrofit-prompt-card ${variant}`}>
            <div className="retrofit-prompt-card-content">
                <h3 className="retrofit-prompt-card-title">{title}</h3>
                <p className="retrofit-prompt-card-preview">{preview}</p>
            </div>
            
            <div className="retrofit-prompt-card-actions">
                {variant === "custom" && (
                    <button className="retrofit-prompt-card-delete" onClick={handleDeleteClick}>
                        Delete
                    </button>
                )}
                <button className="retrofit-prompt-card-use" onClick={onUse}>
                    Use Prompt
                </button>
            </div>
        </div>

        <Modal 
            open={isConfirmOpen} 
            title="Delete prompt?" 
            onClose={() => setIsConfirmOpen(false)}
            className="retrofit-prompt-delete-modal"
        >
            <div className="retrofit-prompt-delete-wrapper">
                <p className="retrofit-prompt-delete-desc">
                    Are you sure you want to delete <strong>"{title}"</strong>? This action cannot be undone.
                </p>
                <div className="retrofit-prompt-delete-actions">
                    <button className="retrofit-prompt-delete-confirm" onClick={handleConfirmDelete}>
                        Delete
                    </button>
                    <button className="retrofit-prompt-delete-cancel" onClick={() => setIsConfirmOpen(false)}>
                        Cancel
                    </button>
                </div>
            </div>
        </Modal>
        </>
    )
}
