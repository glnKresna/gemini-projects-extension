import { useState } from "react"
import { Icon } from "@iconify/react"
import { Modal } from "@/shared/ui/modal/Modal"
import { PromptLibrarySidebar } from "./PromptLibrarySidebar"
import { PromptCard } from "./PromptCard"
import { NewPromptComposeModal } from "./NewPromptComposeModal"
import "../styles/PromptLibraryModal.css"

interface PromptLibraryModalProps {
    open: boolean
    onClose: () => void
}

export function PromptLibraryModal({ open, onClose }: PromptLibraryModalProps) {
    const [isComposeOpen, setIsComposeOpen] = useState(false)

    return (
        <>
            <Modal open={open} title="Prompt Library" onClose={onClose} className="retrofit-prompt-library-modal">
            <div className="retrofit-prompt-library-wrapper">
                <p className="retrofit-prompt-library-subtitle">
                    Access ready-to-use templates and store up to 10 custom prompts.
                </p>
                
                <div className="retrofit-prompt-library-layout">
                    <PromptLibrarySidebar />
                    
                    <div className="retrofit-prompt-library-main">
                        <header className="retrofit-prompt-library-header">
                            <div className="retrofit-prompt-library-search">
                                <Icon icon="material-symbols:search-rounded" className="search-icon" />
                                <input type="text" placeholder="Search prompt..." />
                            </div>
                            <button className="retrofit-prompt-library-new-btn" onClick={() => setIsComposeOpen(true)}>
                                <Icon icon="material-symbols:add-rounded" />
                                New Prompt
                            </button>
                        </header>
                        
                        <div className="retrofit-prompt-library-grid">
                            <PromptCard 
                                title="Summarize Text" 
                                preview="Lorem ipsum dolor sit amet, consectetur adipiscing elit. Curabitur faucibus at mi eu rhoncus. Phasellus hendrerit nisi eu nisl vehicula euismod. Donec scelerisque ultrices nisl et aliquet. Vivamus sit amet leo non ipsum porttitor tempus at vel nisi. Duis venenatis orci eros, sit amet placerat leo mattis vel. Praesent accumsan, lectus eget pellentesque commodo, purus libero ornare neque, ut rutrum nisl tellus aliquet leo. Phasellus dolor ligula, suscipit id tellus in, tempus condimentum est. Aliquam eu orci eget dui eleifend tincidunt ut sit amet odio. Nam non justo nibh. Vivamus sit amet dapibus ipsum, ut ultrices massa. Class aptent taciti sociosqu ad litora torquent per conubia nostra, per inceptos himenaeos. Aliquam facilisis nulla sapien. Curabitur varius luctus neque, a ultrices lectus accumsan et." 
                                variant="template" 
                            />
                            <PromptCard 
                                title="Explain Concept" 
                                preview="Explain this concept in simple terms so that a beginner can easily understand it." 
                                variant="template" 
                            />
                            <PromptCard 
                                title="Generate Ideas" 
                                preview="Generate creative ideas or brainstorm solutions for the given problem or topic." 
                                variant="template" 
                            />
                            <PromptCard 
                                title="Rewrite Tone" 
                                preview="Rewrite the following text to have a more professional and formal tone." 
                                variant="template" 
                            />
                            <PromptCard 
                                title="Extract Data" 
                                preview="Extract key data points from the provided text and format them as a table." 
                                variant="template" 
                            />
                            <PromptCard 
                                title="Fix Grammar" 
                                preview="Review the text for grammatical errors and provide a corrected version." 
                                variant="template" 
                            />
                        </div>
                    </div>
                </div>
            </div>
            </Modal>

            <NewPromptComposeModal 
                open={isComposeOpen} 
                onClose={() => setIsComposeOpen(false)} 
            />
        </>
    )
}