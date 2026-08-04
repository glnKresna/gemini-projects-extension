import { useState } from "react"
import "../styles/PromptLibrarySidebar.css"

export function PromptLibrarySidebar() {
    const [selected, setSelected] = useState("Recent")

    const menuItems = ["Recent", "All Prompts", "Template Prompts", "Your Prompts"]

    return (
        <aside className="retrofit-prompt-sidebar">
            <nav className="retrofit-prompt-sidebar-nav">
                {menuItems.map((item) => (
                    <button
                        key={item}
                        className={`retrofit-prompt-sidebar-item ${selected === item ? "selected" : ""}`}
                        onClick={() => setSelected(item)}
                    >
                        {item}
                    </button>
                ))}
            </nav>
        </aside>
    )
}
