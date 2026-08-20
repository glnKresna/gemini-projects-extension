import { useState, useCallback, useMemo } from "react"
import { getConversationList } from "@/shared/gemini/conversations"

export function useConversationSelection() {
    const [isSelectionMode, setSelectionMode] = useState(false)
    const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
    const [lastSelectedId, setLastSelectedId] = useState<string | null>(null)

    const toggle = useCallback((id: string, isShiftKey = false) => {
        setSelectedIds((prev) => {
            const next = new Set(prev)
            let handledShift = false

            if (isShiftKey && lastSelectedId) {
                const domConversations = getConversationList()
                const ids = domConversations.map(c => c.id)
                
                const startIndex = ids.indexOf(lastSelectedId)
                const endIndex = ids.indexOf(id)

                if (startIndex !== -1 && endIndex !== -1) {
                    const min = Math.min(startIndex, endIndex)
                    const max = Math.max(startIndex, endIndex)
                    
                    // Select everything in the range
                    for (let i = min; i <= max; i++) {
                        next.add(ids[i])
                    }
                    handledShift = true
                }
            }

            if (!handledShift) {
                if (next.has(id)) {
                    next.delete(id)
                } else {
                    next.add(id)
                }
            }
            
            if (next.size === 0) {
                setSelectionMode(false)
            }
            
            return next
        })
        
        setLastSelectedId(id)
    }, [lastSelectedId])

    const selectAll = useCallback((ids: string[]) => {
        setSelectedIds(new Set(ids))
    }, [])

    const clear = useCallback(() => {
        setSelectedIds(new Set())
    }, [])

    const enterSelectionMode = useCallback(() => {
        setSelectionMode(true)
    }, [])

    const exitSelectionMode = useCallback(() => {
        setSelectionMode(false)
        setSelectedIds(new Set())
    }, [])

    const isSelected = useCallback((id: string) => selectedIds.has(id), [selectedIds])

    const selectedCount = useMemo(() => selectedIds.size, [selectedIds])

    return {
        isSelectionMode,
        enterSelectionMode,
        exitSelectionMode,
        selectedIds,
        selectedCount,
        isSelected,
        toggle,
        selectAll,
        clear,
    }
}