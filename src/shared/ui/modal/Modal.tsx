import type React from "react";
import { createPortal } from "react-dom";
import { getMainContentArea } from "@/shared/gemini/elements";
import "./Modal.css";

interface ModalProps {
    open: boolean;
    title: string;
    onClose: () => void;
    children: React.ReactNode;
}

export function Modal({open, title, onClose, children}: ModalProps) {
    if (!open) return null;

    const container = getMainContentArea();
    if (!container) return null;

    return createPortal(
        <div className="retrofit-modal-overlay" onClick={onClose}>
            <div className="retrofit-modal" onClick={(event) => event.stopPropagation()}>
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
    );
}