import type React from "react"
import { createPortal } from "react-dom"
import { useState, useRef } from "react"
import { getMainContentArea } from "@/shared/gemini/elements"
import "./Modal.css"

interface ModalProps {
    open: boolean
    title: string
    subtitle?: string
    onClose: () => void
    children: React.ReactNode
    className?: string
}

export function Modal({open, title, subtitle, onClose, children, className}: ModalProps) {
    const [render, setRender] = useState(open)
    const [isClosing, setIsClosing] = useState(false)
    const [prevOpen, setPrevOpen] = useState(open)
    const overlayMouseDownRef = useRef(false)

    if (open !== prevOpen) {
        setPrevOpen(open)
        if (open) {
            setRender(true)
            setIsClosing(false)
        } else if (render) {
            setIsClosing(true)
        }
    }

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
            onMouseDown={(e) => {
                if (e.target === e.currentTarget) {
                    overlayMouseDownRef.current = true
                }
            }}
            onMouseUp={(e) => {
                if (e.target === e.currentTarget && overlayMouseDownRef.current) {
                    onClose()
                }
                overlayMouseDownRef.current = false
            }}
            onAnimationEnd={handleAnimationEnd}
        >
            <div className={`retrofit-modal ${className || ""}`.trim()} onClick={(event) => event.stopPropagation()}>
                <header className="retrofit-modal-header">
                    <div className="retrofit-modal-titles">
                        <h2 className="retrofit-modal-title">
                            {title}
                        </h2>
                        {subtitle && (
                            <p className="retrofit-modal-subtitle">
                                {subtitle}
                            </p>
                        )}
                    </div>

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