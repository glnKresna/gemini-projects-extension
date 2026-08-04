import type React from "react"
import { Icon } from "@iconify/react"
import "../styles/PromptCard.css"

export type PromptCardProps = {
    title: string
    preview: string
    variant: "template" | "custom"
}

export function PromptCard({ title, preview, variant }: PromptCardProps) {
    return (
        <div className={`retrofit-prompt-card ${variant}`}>
            <div className="retrofit-prompt-card-content">
                <h3 className="retrofit-prompt-card-title">{title}</h3>
                <p className="retrofit-prompt-card-preview">{preview}</p>
            </div>
            
            <div className="retrofit-prompt-card-actions">
                {variant === "custom" && (
                    <button className="retrofit-prompt-card-delete">
                        Delete
                    </button>
                )}
                <button className="retrofit-prompt-card-use">
                    Use Prompt
                </button>
            </div>
        </div>
    )
}
