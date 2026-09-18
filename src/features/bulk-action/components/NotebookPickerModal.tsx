import { useEffect, useState } from "react"
import { Icon } from "@iconify/react"
import { Modal } from "@/shared/ui/modal/Modal"
import { getAvailableNotebooks, type GeminiNotebookItem } from "@/shared/gemini/notebooks"
import "../styles/NotebookPickerModal.css"

interface NotebookPickerModalProps {
    open: boolean
    onClose: () => void
    onSelectNotebook: (notebook: GeminiNotebookItem) => void
}

export function NotebookPickerModal({ open, onClose, onSelectNotebook }: NotebookPickerModalProps) {
    const [notebooks, setNotebooks] = useState<GeminiNotebookItem[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        if (!open) return

        let isMounted = true

        getAvailableNotebooks().then((items) => {
            if (isMounted) {
                setNotebooks(items)
                setLoading(false)
            }
        })

        return () => {
            isMounted = false
        }
    }, [open])

    return (
        <Modal
            open={open}
            title="Move chat"
            subtitle="Select a destination notebook"
            onClose={onClose}
            className="retrofit-notebook-picker-modal"
        >
            <div className="retrofit-notebook-picker-container">
                {loading ? (
                    <div className="retrofit-notebook-picker-skeleton-list" aria-busy="true" aria-label="Loading notebooks">
                        <div className="retrofit-notebook-picker-skeleton" style={{ animationDelay: "0ms" }} />
                        <div className="retrofit-notebook-picker-skeleton" style={{ animationDelay: "120ms" }} />
                        <div className="retrofit-notebook-picker-skeleton" style={{ animationDelay: "240ms" }} />
                    </div>
                ) : notebooks.length > 0 ? (
                    <div className="retrofit-notebook-picker-list">
                        {notebooks.map((nb) => (
                            <button
                                key={nb.id}
                                className="retrofit-notebook-picker-item"
                                onClick={() => onSelectNotebook(nb)}
                            >
                                <Icon icon="material-symbols:book-outline" width={20} height={20} />
                                <span className="retrofit-notebook-picker-title">{nb.title}</span>
                            </button>
                        ))}
                    </div>
                ) : (
                    <div className="retrofit-notebook-picker-empty">
                        No notebooks found. Open or create a notebook in Gemini first.
                    </div>
                )}
            </div>
        </Modal>
    )
}
