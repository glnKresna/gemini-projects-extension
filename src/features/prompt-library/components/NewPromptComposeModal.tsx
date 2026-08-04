import { useState } from "react"
import { Modal } from "@/shared/ui/modal/Modal"
import "../styles/NewPromptComposeModal.css"

interface NewPromptComposeModalProps {
    open: boolean
    onClose: () => void
}

export function NewPromptComposeModal({ open, onClose }: NewPromptComposeModalProps) {
    const [title, setTitle] = useState("")
    const [promptContent, setPromptContent] = useState("")

    const isSaveDisabled = !title.trim() || !promptContent.trim()

    // Optionally handle save
    const handleSave = () => {
        if (isSaveDisabled) return
        onClose() // For now, no business logic, just close overlay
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
                            placeholder="Enter the content of your prompt" 
                            value={promptContent}
                            onChange={(e) => setPromptContent(e.target.value)}
                        />
                    </div>
                </div>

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
