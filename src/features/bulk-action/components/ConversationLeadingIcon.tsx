import { Icon } from "@iconify/react"
import { useEffect, useState } from "react"
import "../styles/Sidebar.css"

export interface ConversationLeadingIconProps {
    rowElement: HTMLElement
    selected: boolean
    selectionMode: boolean
    onToggle: (isShiftKey: boolean) => void
    onEnterSelectionMode: () => void
}

export function ConversationLeadingIcon({
    rowElement,
    selected,
    selectionMode,
    onToggle,
    onEnterSelectionMode,
}: ConversationLeadingIconProps) {
    const [isHovered, setIsHovered] = useState(false)

    useEffect(() => {
        if (!rowElement) return

        const handleMouseEnter = () => setIsHovered(true)
        const handleMouseLeave = () => setIsHovered(false)

        rowElement.addEventListener("mouseenter", handleMouseEnter)
        rowElement.addEventListener("mouseleave", handleMouseLeave)

        return () => {
            rowElement.removeEventListener("mouseenter", handleMouseEnter)
            rowElement.removeEventListener("mouseleave", handleMouseLeave)
        }
    }, [rowElement])

    const handleClick = (e: React.MouseEvent) => {
        e.stopPropagation()
        e.preventDefault()

        if (!selectionMode) {
            onEnterSelectionMode()
        }
        onToggle(e.shiftKey)
    }

    let iconName = "material-symbols:chat-bubble-outline"
    if (selectionMode) {
        iconName = selected ? "material-symbols:check-box" : "material-symbols:check-box-outline-blank"
    } else if (isHovered) {
        iconName = "material-symbols:check-box-outline-blank"
    }

    return (
        <button 
            type="button"
            role="checkbox"
            aria-checked={selected}
            aria-label="Select conversation"
            className={`retrofit-conversation-icon-wrapper ${selected ? "checked" : ""}`}
            onClick={handleClick}
        >
            <Icon icon={iconName} style={{ fontSize: 20 }} />
        </button>
    )
}
