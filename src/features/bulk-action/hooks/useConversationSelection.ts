import { useState, useCallback, useMemo } from "react"

export function useConversationSelection() {
    const [isSelectionMode, setSelectionMode] = useState(false)
    const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())

    const toggle = useCallback((id: string) => {
        setSelectedIds((prev) => {
            const next = new Set(prev)
            if (next.has(id)) {
                next.delete(id)
            } else {
                next.add(id)
            }
            return next
        })
    }, [])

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