import { useEffect, useState } from "react"
import { createPortal } from "react-dom"
import { getMainContentArea } from "@/shared/gemini/elements"
import "./Snackbar.css"

interface SnackbarProps {
    open: boolean
    message: string
    duration?: number
    onClose: () => void
}

export function Snackbar({ open, message, duration = 3000, onClose }: SnackbarProps) {
    const [render, setRender] = useState(open)
    const [isClosing, setIsClosing] = useState(false)
    const [prevOpen, setPrevOpen] = useState(open)

    if (open !== prevOpen) {
        setPrevOpen(open)
        if (open) {
            setRender(true)
            setIsClosing(false)
        } else if (render) {
            setIsClosing(true)
        }
    }

    useEffect(() => {
        let timeoutId: number
        if (open && !isClosing) {
            timeoutId = window.setTimeout(() => {
                onClose()
            }, duration)
        }
        return () => window.clearTimeout(timeoutId)
    }, [open, isClosing, duration, onClose])

    const handleAnimationEnd = (e: React.AnimationEvent) => {
        if (e.target === e.currentTarget && isClosing) {
            setRender(false)
            setIsClosing(false)
        }
    }

    if (!render) return null

    const container = getMainContentArea()
    if (!container) return null

    return createPortal(
        <div 
            className={`retrofit-snackbar ${isClosing ? "closing" : ""}`}
            onAnimationEnd={handleAnimationEnd}
        >
            <div className="retrofit-snackbar-content retrofit-root">
                {message}
            </div>
        </div>,
        container
    )
}
