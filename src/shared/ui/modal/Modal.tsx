import type React from "react"
import { createPortal } from "react-dom"
import { useState, useEffect } from "react"
import { getMainContentArea } from "@/shared/gemini/elements"
import "./Modal.css"

interface ModalProps {
    open: boolean
    title: string
    onClose: () => void
    children: React.ReactNode
    className?: string
}

export function Modal({open, title, onClose, children, className}: ModalProps) {
    const [render, setRender] = useState(open)
    const [isClosing, setIsClosing] = useState(false)

    useEffect(() => {
        if (open) {
            setRender(true)
            setIsClosing(false)
        } else if (render) {
            setIsClosing(true)
        }
    }, [open, render])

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
            className={`retrofit-modal-overlay retrofit-root ${isClosing ? "closing" : ""}`} 
            onClick={onClose}
            onAnimationEnd={handleAnimationEnd}
        >
            <div className={`retrofit-modal ${className || ""}`.trim()} onClick={(event) => event.stopPropagation()}>
                <header className="retrofit-modal-header">
                    <h2 className="retrofit-modal-title">
                        {title}
                    </h2>

                    <button className="retrofit-modal-close" onClick={onClose} aria-label="Close">
                        ✕
                    </button>
                </header>

                <div className="retrofit-modal-body">
                    {children}
                </div>
            </div>
        </div>,
        
        container
    )
}