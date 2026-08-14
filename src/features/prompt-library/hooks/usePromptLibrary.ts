import { useState, useEffect, useCallback, useMemo, useRef } from "react"
import { get, set } from "@/shared/storage/storage"
import { STORAGE_KEYS } from "@/shared/constants/storageKeys"
import { TEMPLATE_PROMPTS } from "@/shared/constants/templatePrompts"
import type { Prompt } from "@/shared/types/types"


export type PromptCategory = "all" | "template" | "custom"


export function usePromptLibrary() {
    const [customPrompts, setCustomPrompts] = useState<Prompt[]>([])
    const customPromptsRef = useRef(customPrompts)
    const [loading, setLoading] = useState(true)
    const [searchQuery, setSearchQuery] = useState("")
    const [selectedCategory, setSelectedCategory] = useState<PromptCategory>("all")

    const isMounted = useRef(true)
    useEffect(() => {
        return () => {
            isMounted.current = false
        }
    }, [])

    useEffect(() => {
        customPromptsRef.current = customPrompts
    }, [customPrompts])

    const savePrompts = useCallback(async (newPrompts: Prompt[]) => {
        try {
            await set<Prompt[]>("sync", STORAGE_KEYS.PROMPT_LIBRARY.CUSTOM_PROMPTS, newPrompts)
            customPromptsRef.current = newPrompts
            if (isMounted.current) setCustomPrompts(newPrompts)
        } catch (error) {
            console.error("Failed to save prompts to storage:", error)
            throw error 
        }
    }, [])

    const reload = useCallback(async () => {
        setLoading(true)
        try {
            const storedPrompts = await get<Prompt[]>("sync", STORAGE_KEYS.PROMPT_LIBRARY.CUSTOM_PROMPTS)
            if (isMounted.current) setCustomPrompts(storedPrompts ?? [])
        } catch (error) {
            console.error("Failed to load prompts", error)
            if (isMounted.current) setCustomPrompts([])
        } finally {
            if (isMounted.current) setLoading(false)
        }
    }, [])

    const addPrompt = useCallback(async (newPrompt: Prompt) => {
        const currentPrompts = customPromptsRef.current

        if (currentPrompts.length >= 10) {
            throw new Error("Maximum of 10 custom prompts allowed.")
        }
        
        const updatedPrompts = [newPrompt, ...currentPrompts]
        await savePrompts(updatedPrompts)
    }, [savePrompts])

    const updatePrompt = useCallback(async (updatedPrompt: Prompt) => {
        const updatedPrompts = customPromptsRef.current.map(p => 
            p.id === updatedPrompt.id ? updatedPrompt : p
        )
        await savePrompts(updatedPrompts)
    }, [savePrompts])

    const deletePrompt = useCallback(async (id: string) => {
        const updatedPrompts = customPromptsRef.current.filter(p => p.id !== id)
        await savePrompts(updatedPrompts)
    }, [savePrompts])

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        reload()
    }, [reload])

    const allPrompts = useMemo(() => [...customPrompts, ...TEMPLATE_PROMPTS], [customPrompts])

    const displayedPrompts = useMemo(() => {
        let filtered = allPrompts

        switch (selectedCategory) {
            case "template":
            filtered = filtered.filter(prompt => prompt.source === "template")
            break
            case "custom":
            filtered = filtered.filter(prompt => prompt.source === "custom")
            break
            default:
            break
        }

        const query = searchQuery.trim().toLowerCase()

        if (!query) {
            return filtered
        }

        return filtered.filter(prompt => {
            const matchesTitle = prompt.title.toLowerCase().includes(query)
            if (matchesTitle) return true // Early exit

            return prompt.content.toLowerCase().includes(query)
        })
    }, [allPrompts, selectedCategory, searchQuery])

    return {
        prompts: allPrompts,
        displayedPrompts,
        searchQuery,
        setSearchQuery,
        loading,
        reload,
        addPrompt,
        updatePrompt,
        deletePrompt,
        selectedCategory,
        setSelectedCategory
    }
}
