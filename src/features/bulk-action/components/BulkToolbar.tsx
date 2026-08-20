import { Icon } from "@iconify/react"
import { useState } from "react"
import { Modal } from "@/shared/ui/modal/Modal"
import { Snackbar } from "@/shared/ui/snackbar/Snackbar"
import { bulkDeleteConversations } from "../deleteConversations"
import { getConversationList } from "@/shared/gemini/conversations"
import "../styles/Sidebar.css"

interface BulkToolbarProps {
    hidden?: boolean
    selectedIds?: Set<string>
    onClear?: () => void
}

export function BulkToolbar({ hidden = true, selectedIds, onClear }: BulkToolbarProps) {
    const [isDeleting, setIsDeleting] = useState(false)
    const [showConfirmModal, setShowConfirmModal] = useState(false)
    const [snackbarMessage, setSnackbarMessage] = useState("")

    const handleDeleteClick = () => {
        if (!selectedIds || selectedIds.size === 0) return
        setShowConfirmModal(true)
    }

    const handleConfirmDelete = async () => {
        if (!selectedIds || selectedIds.size === 0) return

        setIsDeleting(true)
        setShowConfirmModal(false)
        setSnackbarMessage(`0/${selectedIds.size} deleted`)

        try {
            const idsArray = Array.from(selectedIds)
            const domConversations = getConversationList()

            await bulkDeleteConversations(idsArray, {
                onProgress: (completed, total) => {
                    setSnackbarMessage(`${completed}/${total} deleted`)
                },
                onSuccess: (id) => {
                    // Instantly rip the chat from the DOM the millisecond it deletes
                    const conv = domConversations.find(c => c.id === id)
                    if (conv && conv.element) {
                        conv.element.remove()
                    }
                }
            })
            
            setSnackbarMessage("Chats deleted")
        } finally {
            setIsDeleting(false)
            if (onClear) onClear()
        }
    }

    const size = selectedIds?.size || 0

    return (
        <>
            <div className={`retrofit-bulk-toolbar ${hidden ? "hidden" : ""}`}>
                <button 
                    className="retrofit-bulk-toolbar-btn" 
                    title="Delete"
                    onClick={handleDeleteClick}
                    disabled={size === 0 || isDeleting}
                    style={{ opacity: size > 0 && !isDeleting ? 1 : 0.5, cursor: size > 0 && !isDeleting ? "pointer" : "not-allowed" }}
                >
                    {isDeleting ? (
                        <Icon icon="line-md:loading-twotone-loop" />
                    ) : (
                        <Icon icon="material-symbols:delete-outline" />
                    )}
                </button>
                <button className="retrofit-bulk-toolbar-btn" disabled title="Pin">
                    <Icon icon="material-symbols:keep-outline" />
                </button>
                <button className="retrofit-bulk-toolbar-btn" disabled title="Move to Notebook">
                    <Icon icon="material-symbols:folder-outline" />
                </button>
            </div>

            <Modal
                open={showConfirmModal}
                title="Delete chats?"
                onClose={() => setShowConfirmModal(false)}
                className="retrofit-prompt-delete-modal"
            >
                <div className="retrofit-prompt-delete-wrapper">
                    <p className="retrofit-prompt-delete-desc">
                        Are you sure you want to delete <strong>{size}</strong> chats? This action cannot be undone.
                    </p>
                    <div className="retrofit-prompt-delete-actions">
                        <button className="retrofit-prompt-delete-confirm" onClick={handleConfirmDelete}>
                            Delete
                        </button>
                        <button className="retrofit-prompt-delete-cancel" onClick={() => setShowConfirmModal(false)}>
                            Cancel
                        </button>
                    </div>
                </div>
            </Modal>

            <Snackbar 
                open={!!snackbarMessage} 
                message={snackbarMessage} 
                duration={isDeleting ? 100000 : 3000} 
                onClose={() => setSnackbarMessage("")} 
            />
        </>
    )
}
