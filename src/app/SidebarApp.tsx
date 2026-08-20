import { createPortal } from "react-dom"
import { useState, useEffect, useRef } from "react"
import { GEMINI_SELECTOR } from "@/shared/gemini/selector"
import { getAllConversationIds, getConversationList } from "@/shared/gemini/conversations"
import { ConversationLeadingIcon } from "@/features/bulk-action/components/ConversationLeadingIcon"
import { useConversationSelection } from "@/features/bulk-action/hooks/useConversationSelection"
import { RetrofitSidebarHeader } from "@/features/bulk-action/components/RetrofitSidebarHeader"
import { getRecentHeaderActionSlot, getConversationSlot } from "@/shared/gemini/elements"
import { collectAllConversationIds } from "@/shared/gemini/conversations"

export function SidebarApp({ version }: { version?: number }) {
    const conversations = getConversationList()
    const [isCollectingAll, setIsCollectingAll] = useState(false)
    const { isSelectionMode, enterSelectionMode, isSelected, toggle, exitSelectionMode, selectAll, clear, selectedCount, selectedIds } = useConversationSelection()

    useEffect(() => {
        if (!isSelectionMode) return

        const handleDocumentClick = (event: MouseEvent) => {
            const target = event.target

            if (!(target instanceof HTMLElement)) {
                return
            }

            if (target.closest(GEMINI_SELECTOR.sidebar)) {
                return
            }

            if (target.closest(GEMINI_SELECTOR.composerContainer)) {
                return
            }

            exitSelectionMode()
        }

        document.addEventListener("click", handleDocumentClick)

        return () => {
            document.removeEventListener("click", handleDocumentClick)
        }
    }, [isSelectionMode, exitSelectionMode])

    const handleSelectAll = async () => {
        enterSelectionMode()
        
        setIsCollectingAll(true)
        try {
            const allIds = await collectAllConversationIds()
            selectAll(allIds)
        } finally {
            setIsCollectingAll(false)
        }
    }

    return (
        <>
            <RetrofitSidebarHeader 
                conversations={conversations}
                isSelectionMode={isSelectionMode}
                selectedCount={selectedCount}
                onSelectAll={handleSelectAll}
                isCollectingAll={isCollectingAll}
                clear={exitSelectionMode}
                enterSelectionMode={enterSelectionMode}
                selectedIds={selectedIds}
            />

            {conversations.map((conv) => {
                const target = getConversationSlot(conv.element)
                if (!target) return null

                return createPortal(
                    <ConversationLeadingIcon 
                        key={conv.id}
                        rowElement={conv.element}
                        selected={isSelected(conv.id)}
                        selectionMode={isSelectionMode}
                        onToggle={(isShiftKey) => toggle(conv.id, isShiftKey)}
                        onEnterSelectionMode={enterSelectionMode}
                    />, 
                    target
                )
            })}
        </>
    )
}