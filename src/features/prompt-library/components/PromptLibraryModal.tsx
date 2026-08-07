import { useState, useEffect } from "react"
import { Icon } from "@iconify/react"
import { Modal } from "@/shared/ui/modal/Modal"
import { PromptLibrarySidebar } from "./PromptLibrarySidebar"
import { PromptCard } from "./PromptCard"
import { NewPromptComposeModal } from "./NewPromptComposeModal"
import { usePromptLibrary } from "../hooks/usePromptLibrary"
import { Snackbar } from "@/shared/ui/snackbar/Snackbar"
import type { Prompt } from "@/shared/types/types"
import { insertPrompt } from "@/shared/gemini/composer"
import { getSidebar } from "@/shared/gemini/elements"
import "../styles/PromptLibraryModal.css"

interface PromptLibraryModalProps {
    open: boolean
    onClose: () => void
}

export function PromptLibraryModal({ open, onClose }: PromptLibraryModalProps) {
    const [isComposeOpen, setIsComposeOpen] = useState(false)
    const [snackbarMessage, setSnackbarMessage] = useState("")
    const { 
        displayedPrompts, 
        searchQuery, 
        setSearchQuery, 
        addPrompt, 
        deletePrompt,
        selectedCategory,
        setSelectedCategory
    } = usePromptLibrary()

    useEffect(() => {
        if (!open) return

        const handleDocumentClick = (e: MouseEvent) => {
            const sidebar = getSidebar()
            if (sidebar && sidebar.contains(e.target as Node)) {
                onClose()
            }
        }

        document.addEventListener("mousedown", handleDocumentClick)
        return () => {
            document.removeEventListener("mousedown", handleDocumentClick)
        }
    }, [open, onClose])

    const handleAddPrompt = async (prompt: Prompt) => {
        try {
            await addPrompt(prompt)
            setSnackbarMessage("Prompt saved successfully")
        } catch (error) {
            setSnackbarMessage("Cannot save new prompts. You have reached the maximum limit of 10 custom prompts.")
            throw error
        }
    }

    const handleDeletePrompt = async (id: string) => {
        await deletePrompt(id)
        setSnackbarMessage("Prompt deleted")
    }

    const handleUsePrompt = (content: string) => {
        const success = insertPrompt(content)

        if (!success) {
            setSnackbarMessage("Unable to find Gemini prompt input.")
            return
        }

        onClose()
        setSnackbarMessage("Prompt inserted")
    }

    return (
        <>
            <Modal open={open} title="Prompt Library" onClose={onClose} className="retrofit-prompt-library-modal">
            <div className="retrofit-prompt-library-wrapper">
                <p className="retrofit-prompt-library-subtitle">
                    Access ready-to-use templates and store up to 10 custom prompts.
                </p>
                
                <div className="retrofit-prompt-library-layout">
                    <PromptLibrarySidebar 
                        selectedCategory={selectedCategory}
                        onCategoryChange={setSelectedCategory}
                    />
                    
                    <div className="retrofit-prompt-library-main">
                        <header className="retrofit-prompt-library-header">
                            <div className="retrofit-prompt-library-search">
                                <Icon icon="material-symbols:search-rounded" className="search-icon" />
                                <input 
                                    type="text" 
                                    placeholder="Search prompt..." 
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                            </div>
                            <button className="retrofit-prompt-library-new-btn" onClick={() => setIsComposeOpen(true)}>
                                <Icon icon="material-symbols:add-rounded" />
                                New Prompt
                            </button>
                        </header>
                        
                        <div className="retrofit-prompt-library-grid">
                            {displayedPrompts.map(prompt => (
                                <PromptCard 
                                    key={prompt.id}
                                    title={prompt.title} 
                                    preview={prompt.content} 
                                    variant={prompt.source} 
                                    onDelete={() => handleDeletePrompt(prompt.id)}
                                    onUse={() => handleUsePrompt(prompt.content)}
                                />
                            ))}
                        </div>
                    </div>
                </div>
            </div>
            </Modal>

            <NewPromptComposeModal 
                open={isComposeOpen} 
                onClose={() => setIsComposeOpen(false)} 
                onSave={handleAddPrompt}
            />

            <Snackbar 
                open={!!snackbarMessage} 
                message={snackbarMessage} 
                onClose={() => setSnackbarMessage("")} 
            />
        </>
    )
}