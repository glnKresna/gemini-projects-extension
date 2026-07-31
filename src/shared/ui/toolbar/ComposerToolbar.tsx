import "./ComposerToolbar.css";

interface ComposerToolbarProps {
    children: React.ReactNode;
}

export function ComposerToolbar({children}: ComposerToolbarProps) {
    return (
        <div className="retrofit-toolbar retrofit-root">
            {children}
        </div>
    );
}