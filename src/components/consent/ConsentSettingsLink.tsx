"use client"

import { OPEN_CONSENT_EVENT } from "./ConsentManager"

export default function ConsentSettingsLink({ className }: { className?: string }) {
    return (
        <button
            type="button"
            className={className}
            onClick={() => window.dispatchEvent(new Event(OPEN_CONSENT_EVENT))}
        >
            Datenschutz-Einstellungen
        </button>
    )
}
