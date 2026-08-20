import { Icon } from "@iconify/react"
import { BulkToolbar } from "./BulkToolbar"
import { useStickyScroll } from "../hooks/useStickyScroll"
import type { ConversationListEntry } from "@/shared/gemini/conversations"
import "../styles/Sidebar.css"

export interface RetrofitSidebarHeaderProps {
    conversations: ConversationListEntry[]
    isSelectionMode: boolean
    selectedCount: number
    onSelectAll: () => void
    isCollectingAll: boolean
    clear: () => void
    enterSelectionMode: () => void
    selectedIds: Set<string>
}

export function RetrofitSidebarHeader({
    conversations,
    isSelectionMode,
    selectedCount,
    onSelectAll,
    isCollectingAll,
    clear,
    enterSelectionMode,
    selectedIds,
}: RetrofitSidebarHeaderProps) {
    const { isSticky, sentinelRef } = useStickyScroll(164)
    const totalCount = conversations.length
    // If we've fetched from the network, selectedCount might be larger than conversations.length.
    // If selectedCount is exactly conversations.length (and > 0), they've selected all visible DOM items.
    // If selectedCount > conversations.length, they've selected items from the network.
    const allSelected = selectedCount > 0 && selectedCount >= conversations.length
    const someSelected = selectedCount > 0 && selectedCount < conversations.length

    let iconName = "material-symbols:check-box-outline-blank"
    if (allSelected) {
        iconName = "material-symbols:check-box"
    } else if (someSelected) {
        iconName = "material-symbols:indeterminate-check-box"
    }

    const handleClick = (e: React.MouseEvent) => {
        e.stopPropagation()
        if (isCollectingAll) return
        if (allSelected) {
            clear()
        } else {
            onSelectAll()
        }
    }

    const isCheckedState = allSelected || someSelected

    return (
        <>
            <div ref={sentinelRef} style={{ width: "100%", height: 1 }} />
            {isSticky && <div style={{ height: 68 }} />} {/* Invisible spacer to prevent jump when container goes fixed */}
            <div className={`retrofit-sidebar-header-container retrofit-root ${isSticky ? "is-sticky" : ""}`}>
                <button 
                    type="button"
                    role="checkbox"
                    aria-checked={allSelected ? true : someSelected ? "mixed" : false}
                    aria-label="Select all conversations"
                    className="retrofit-sidebar-header-action" 
                    onClick={handleClick}
                >
                    <div className={`retrofit-sidebar-header-icon-wrapper ${isCheckedState ? "checked" : ""}`}>
                        <Icon icon={iconName} style={{ fontSize: 20 }} />
                    </div>
                    <span className="retrofit-sidebar-header-text">Retrofit</span>
                </button>
                <BulkToolbar hidden={!isSelectionMode} selectedIds={selectedIds} onClear={clear} />
            </div>
        </>
    )
}
