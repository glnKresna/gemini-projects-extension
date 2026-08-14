import { Icon } from "@iconify/react"
import "../styles/sidebar.css"

interface BulkToolbarProps {
    hidden?: boolean
}

export function BulkToolbar({ hidden = true }: BulkToolbarProps) {
    return (
        <div className={`retrofit-bulk-toolbar ${hidden ? "hidden" : ""}`}>
            <button className="retrofit-bulk-toolbar-btn" disabled title="Delete">
                <Icon icon="material-symbols:delete-outline" />
            </button>
            <button className="retrofit-bulk-toolbar-btn" disabled title="Pin">
                <Icon icon="material-symbols:keep-outline" />
            </button>
            <button className="retrofit-bulk-toolbar-btn" disabled title="Move to Notebook">
                <Icon icon="material-symbols:folder-outline" />
            </button>
        </div>
    )
}
