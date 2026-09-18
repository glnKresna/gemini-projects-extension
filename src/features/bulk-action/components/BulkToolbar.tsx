import { Icon } from "@iconify/react"
import { useState } from "react"
import { Modal } from "@/shared/ui/modal/Modal"
import { Snackbar } from "@/shared/ui/snackbar/Snackbar"
import { bulkDeleteConversations } from "../deleteConversations"
import { bulkPinConversations } from "../pinConversations"
import { bulkMoveConversationsToNotebook } from "../moveConversationsToNotebook"
import { NotebookPickerModal } from "./NotebookPickerModal"
import type { GeminiNotebookItem } from "@/shared/gemini/notebooks"
import { getConversationList } from "@/shared/gemini/conversations"
import "../styles/Sidebar.css"

interface BulkToolbarProps {
    hidden?: boolean
    selectedIds?: Set<string>
    onClear?: () => void
}

export function BulkToolbar({ hidden = true, selectedIds, onClear }: BulkToolbarProps) {
    const [isProcessing, setIsProcessing] = useState(false)
    const [showConfirmModal, setShowConfirmModal] = useState(false)
    const [showNotebookModal, setShowNotebookModal] = useState(false)
    const [snackbarMessage, setSnackbarMessage] = useState("")

    const size = selectedIds?.size || 0

    const handleDeleteClick = () => {
        if (!selectedIds || selectedIds.size === 0) return
        setShowConfirmModal(true)
    }

    const handleConfirmDelete = async () => {
        if (!selectedIds || selectedIds.size === 0) return

        setIsProcessing(true)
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
                    const conv = domConversations.find(c => c.id === id)
                    if (conv && conv.element) {
                        conv.element.remove()
                    }
                }
            })
            
            setSnackbarMessage("Chats deleted")
        } finally {
            setIsProcessing(false)
            if (onClear) onClear()
        }
    }

    const handlePinToggle = async (isPinned: boolean) => {
        if (!selectedIds || selectedIds.size === 0 || isProcessing) return

        setIsProcessing(true)
        const allConversations = getConversationList()
        const entriesToPin = allConversations.filter(c => selectedIds.has(c.id))

        const actionText = isPinned ? "pinned" : "unpinned"
        setSnackbarMessage(`0/${entriesToPin.length} ${actionText}`)

        try {
            await bulkPinConversations(
                entriesToPin,
                isPinned,
                (completed, total) => {
                    setSnackbarMessage(`${completed}/${total} ${actionText}`)
                }
            )
            setSnackbarMessage(`Chats ${actionText}. Refreshing...`)
            setTimeout(() => {
                window.location.reload()
            }, 1000)
        } finally {
            setIsProcessing(false)
            if (onClear) onClear()
        }
    }

    const handleMoveToNotebook = async (notebook: GeminiNotebookItem) => {
        if (!selectedIds || selectedIds.size === 0 || isProcessing) return

        setShowNotebookModal(false)
        setIsProcessing(true)

        const allConversations = getConversationList()
        const entriesToMove = allConversations.filter(c => selectedIds.has(c.id))

        setSnackbarMessage(`0/${entriesToMove.length} moved to "${notebook.title}"`)

        try {
            await bulkMoveConversationsToNotebook(
                entriesToMove,
                notebook.id,
                {
                    onProgress: (completed, total) => {
                        setSnackbarMessage(`${completed}/${total} moved to "${notebook.title}"`)
                    }
                }
            )
            setSnackbarMessage(`Chats moved to "${notebook.title}". Refreshing...`)
            setTimeout(() => {
                window.location.reload()
            }, 1000)
        } catch (error) {
            setSnackbarMessage(`Failed to move chats: ${error instanceof Error ? error.message : "Unknown error"}`)
        } finally {
            setIsProcessing(false)
            if (onClear) onClear()
        }
    }

    return (
        <>
            <div className={`retrofit-bulk-toolbar ${hidden ? "hidden" : ""}`}>
                <button 
                    className="retrofit-bulk-toolbar-btn" 
                    title="Delete"
                    onClick={handleDeleteClick}
                    disabled={size === 0 || isProcessing}
                >
                    {isProcessing ? (
                        <Icon icon="line-md:loading-twotone-loop" />
                    ) : (
                        <Icon icon="material-symbols:delete-outline" />
                    )}
                </button>
                <button 
                    className="retrofit-bulk-toolbar-btn" 
                    title="Pin selected"
                    onClick={() => handlePinToggle(true)}
                    disabled={size === 0 || isProcessing}
                >
                    <Icon icon="material-symbols:keep-outline" />
                </button>
                <button 
                    className="retrofit-bulk-toolbar-btn" 
                    title="Move to Notebook"
                    onClick={() => setShowNotebookModal(true)}
                    disabled={size === 0 || isProcessing}
                >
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

            <NotebookPickerModal
                open={showNotebookModal}
                onClose={() => setShowNotebookModal(false)}
                onSelectNotebook={handleMoveToNotebook}
            />

            <Snackbar 
                open={!!snackbarMessage} 
                message={snackbarMessage} 
                duration={isProcessing ? 100000 : 3000} 
                onClose={() => setSnackbarMessage("")} 
            />
        </>
    )
}
