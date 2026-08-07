export interface Prompt {
    id: string
    title: string
    content: string
    source: "template" | "custom"
    createdAt: number
    updatedAt: number
    lastUsedAt?: number
    useCount: number
}