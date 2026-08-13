import "../styles/checkbox.css"

interface CheckboxProps {
    checked: boolean
    onChange: (checked: boolean) => void
    ariaLabel?: string
}

export function Checkbox({ checked, onChange, ariaLabel }: CheckboxProps) {
    return (
        <button
            type="button"
            role="checkbox"
            aria-checked={checked}
            aria-label={ariaLabel}
            className={`retrofit-checkbox ${checked ? "checked" : ""}`}
            onClick={(e) => {
                e.stopPropagation() // don't trigger the chat item's own click/navigation
                onChange(!checked)
            }}
        >
            {checked && (
                <svg viewBox="0 0 16 16" className="retrofit-checkbox-icon" aria-hidden="true">
                    <path
                        d="M3 8.5L6.5 12L13 4.5"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        fill="none"
                    />
                </svg>
            )}
        </button>
    )
}