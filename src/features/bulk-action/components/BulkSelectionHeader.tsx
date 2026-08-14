import { Icon } from "@iconify/react"
import "../styles/sidebar.css"

export function BulkSelectionHeader() {
    return (
        <div className="retrofit-bulk-header-action">
            <Icon icon="material-symbols:check-box-outline-blank" className="retrofit-bulk-header-icon" />
            {/* The text might be redundant if we inject next to the existing title, but following instructions for '☐ Recent' */}
            <span className="retrofit-bulk-header-text">Recent</span>
        </div>
    )
}
