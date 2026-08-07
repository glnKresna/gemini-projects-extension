import { useState } from "react"
import { Modal } from "@/shared/ui/modal/Modal"
import type { Prompt } from "@/shared/types/types"
import "../styles/NewPromptComposeModal.css"

interface NewPromptComposeModalProps {
    open: boolean
    onClose: () => void
    onSave?: (prompt: Prompt) => Promise<void>
}

export function NewPromptComposeModal({ open, onClose, onSave }: NewPromptComposeModalProps) {
    const [title, setTitle] = useState("")
    const [promptContent, setPromptContent] = useState("")
    const [error, setError] = useState<string | null>(null)

    const isSaveDisabled = !title.trim() || !promptContent.trim()

    const handleSave = async () => {
        if (isSaveDisabled || !onSave) return
        
        try {
            setError(null)
            const newPrompt: Prompt = {
                id: crypto.randomUUID(),
                title: title.trim(),
                content: promptContent.trim(),
                source: "custom",
                createdAt: Date.now(),
                updatedAt: Date.now(),
                useCount: 0
            }
            await onSave(newPrompt)
            // Reset state upon success
            setTitle("")
            setPromptContent("")
            onClose()
        } catch (err) {
            setError(err instanceof Error ? err.message : "Failed to save prompt")
        }
    }

    return (
        <Modal open={open} title="Add Custom Prompt" onClose={onClose} className="retrofit-new-prompt-modal">
            <div className="retrofit-new-prompt-wrapper">
                <div className="retrofit-new-prompt-form">
                    <div className="retrofit-new-prompt-field">
                        <label htmlFor="prompt-title">Prompt title</label>
                        <input 
                            id="prompt-title"
                            type="text" 
                            placeholder="Enter the name for your prompt..." 
                            maxLength={75}
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                        />
                    </div>
                    
                    <div className="retrofit-new-prompt-field">
                        <label htmlFor="prompt-content">Your prompt</label>
                        <textarea 
                            id="prompt-content"
                            placeholder="Enter the content of your prompt..." 
                            value={promptContent}
                            onChange={(e) => setPromptContent(e.target.value)}
                        />
                    </div>
                </div>

                {error && <p className="retrofit-error-text">{error}</p>}

                <div className="retrofit-new-prompt-actions">
                    <button className="retrofit-new-prompt-cancel" onClick={onClose}>
                        Cancel
                    </button>
                    <button className="retrofit-new-prompt-save" disabled={isSaveDisabled} onClick={handleSave}>
                        Save
                    </button>
                </div>
            </div>
        </Modal>
    )
}
