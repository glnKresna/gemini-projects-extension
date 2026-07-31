import "./CapsuleButton.css";

interface CapsuleButtonProps {
    label: string;
    icon?: React.ReactNode;
    onClick?: () => void;
    className?: string;
}

export function CapsuleButton({label, icon, onClick, className = ""}: CapsuleButtonProps) {
    return (
        <button
            className={`retrofit-capsule-button ${className}`}
            onClick={onClick}
        >
            {icon && <span>{icon}</span>}
            <span>{label}</span>
        </button>
    );
}