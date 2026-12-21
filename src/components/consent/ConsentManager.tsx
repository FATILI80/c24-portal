"use client"

import { useEffect, useState } from "react"
import Script from "next/script"
import Link from "next/link"

const STORAGE_KEY = "bs-consent-v1"
export const OPEN_CONSENT_EVENT = "bs-open-consent"

type Choice = "granted" | "denied" | null

const GA_ID = process.env.NEXT_PUBLIC_GA_ID || ""
const CLARITY_ID = process.env.NEXT_PUBLIC_CLARITY_ID || ""

function readChoice(): Choice {
    try {
        const v = window.localStorage.getItem(STORAGE_KEY)
        return v === "granted" || v === "denied" ? v : null
    } catch {
        return null
    }
}

/**
 * Einwilligungsbanner (TDDDG § 25 / DSGVO). Google Analytics und Microsoft
 * Clarity werden erst nach ausdrücklicher Zustimmung geladen – und nur, wenn
 * die jeweilige ID in den Umgebungsvariablen gesetzt ist (keine Platzhalter).
 */
export default function ConsentManager() {
    const [choice, setChoice] = useState<Choice>(null)
    const [open, setOpen] = useState(false)

    useEffect(() => {
        // localStorage existiert nur im Browser – bewusst erst nach der Hydration lesen
        const stored = readChoice()
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setChoice(stored)
        setOpen(stored === null)
        const reopen = () => setOpen(true)
        window.addEventListener(OPEN_CONSENT_EVENT, reopen)
        return () => window.removeEventListener(OPEN_CONSENT_EVENT, reopen)
    }, [])

    function decide(next: "granted" | "denied") {
        try {
            window.localStorage.setItem(STORAGE_KEY, next)
        } catch {
            /* Speicher gesperrt – Entscheidung gilt nur für diese Sitzung */
        }
        setChoice(next)
        setOpen(false)
    }

    return (
        <>
            {choice === "granted" && GA_ID && (
                <>
                    <Script
                        strategy="afterInteractive"
                        src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
                    />
                    <Script id="google-analytics" strategy="afterInteractive">
                        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_ID}',{anonymize_ip:true});`}
                    </Script>
                </>
            )}
            {choice === "granted" && CLARITY_ID && (
                <Script id="microsoft-clarity" strategy="afterInteractive">
                    {`(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","${CLARITY_ID}");`}
                </Script>
            )}

            {open && (
                <div
                    role="dialog"
                    aria-label="Datenschutz-Einstellungen"
                    className="fixed inset-x-3 bottom-3 z-[100] mx-auto max-w-2xl rounded-[14px] border border-gold-primary/40 bg-card-bg p-5 text-sm text-text-primary shadow-[0_0_24px_rgba(245,197,24,0.15)]"
                >
                    <p className="font-bold text-gold-primary">Deine Privatsphäre</p>
                    <p className="mt-2 text-zinc-300">
                        Wir möchten anonymisierte Statistiken (Google Analytics) und
                        Nutzungsanalysen (Microsoft Clarity) verwenden, um die Seite zu
                        verbessern. Das passiert nur mit Deiner Einwilligung. Details in
                        der{" "}
                        <Link href="/datenschutz" className="underline text-gold-primary">
                            Datenschutzerklärung
                        </Link>
                        .
                    </p>
                    <div className="mt-4 flex flex-wrap gap-3">
                        <button type="button" className="btn-gold" onClick={() => decide("granted")}>
                            Zustimmen
                        </button>
                        <button type="button" className="btn-outline" onClick={() => decide("denied")}>
                            Ablehnen
                        </button>
                    </div>
                </div>
            )}
        </>
    )
}
