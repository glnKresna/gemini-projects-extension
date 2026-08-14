import { Icon } from "@iconify/react"
import "../styles/sidebar.css"

export function ConversationLeadingIcon() {
    console.log("[BulkAction] ConversationLeadingIcon rendered");
    return (
        <div className="retrofit-conversation-icon-wrapper">
            <Icon icon="material-symbols:chat-bubble-outline" className="retrofit-icon-default" />
            <Icon icon="material-symbols:check-box-outline-blank" className="retrofit-icon-hover" />
            <Icon icon="material-symbols:check-box" className="retrofit-icon-selected" />
        </div>
    )
}
