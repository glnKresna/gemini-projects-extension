import "./ToolbarActionButton.css";

import { CapsuleButton } from "../capsule-button/CapsuleButton";

interface ToolbarActionButtonProps {
    label: string;
    icon?: React.ReactNode;
    onClick?: () => void;
}

export function ToolbarActionButton({label, icon, onClick,}: ToolbarActionButtonProps) {
    return (
        <CapsuleButton
            className="retrofit-toolbar-action-button"
            label={label}
            icon={icon}
            onClick={onClick}
        />
    );
}