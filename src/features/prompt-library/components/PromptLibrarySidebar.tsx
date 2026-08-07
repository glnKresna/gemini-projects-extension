import type { PromptCategory } from "../hooks/usePromptLibrary"
import "../styles/PromptLibrarySidebar.css"

interface PromptLibrarySidebarProps {
    selectedCategory: PromptCategory
    onCategoryChange: (category: PromptCategory) => void
}

export function PromptLibrarySidebar({ selectedCategory, onCategoryChange }: PromptLibrarySidebarProps) {
    const menuItems: { label: string; value: PromptCategory }[] = [
        { label: "All Prompts", value: "all" },
        { label: "Template Prompts", value: "template" },
        { label: "Your Prompts", value: "custom" },
    ]

    return (
        <aside className="retrofit-prompt-sidebar">
            <nav className="retrofit-prompt-sidebar-nav">
                {menuItems.map((item) => (
                    <button
                        key={item.value}
                        className={`retrofit-prompt-sidebar-item ${selectedCategory === item.value ? "selected" : ""}`}
                        onClick={() => onCategoryChange(item.value)}
                    >
                        {item.label}
                    </button>
                ))}
            </nav>
        </aside>
    )
}
