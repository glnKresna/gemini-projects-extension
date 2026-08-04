import type React from "react"
import "../styles/PromptLibrarySidebar.css"

export function PromptLibrarySidebar() {
    return (
        <aside className="retrofit-prompt-sidebar">
            <nav className="retrofit-prompt-sidebar-nav">
                <button className="retrofit-prompt-sidebar-item selected">
                    Recent
                </button>
                <button className="retrofit-prompt-sidebar-item">
                    All Prompts
                </button>
                <button className="retrofit-prompt-sidebar-item">
                    Template Prompts
                </button>
                <button className="retrofit-prompt-sidebar-item">
                    Your Prompts
                </button>
            </nav>
        </aside>
    )
}
