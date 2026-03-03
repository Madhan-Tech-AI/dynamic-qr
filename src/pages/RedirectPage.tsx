import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { getQRByShortCode, incrementScanCount } from '../lib/api'

export default function RedirectPage() {
    const { shortCode } = useParams<{ shortCode: string }>()
    const navigate = useNavigate()
    const [status, setStatus] = useState<'loading' | 'expired' | 'not_found'>('loading')

    useEffect(() => {
        if (!shortCode) {
            navigate('/404', { replace: true })
            return
        }

        async function resolveRedirect() {
            try {
                const record = await getQRByShortCode(shortCode!)
                if (!record) {
                    setStatus('not_found')
                    return
                }

                // Check expiry
                if (record.expires_at && new Date(record.expires_at) < new Date()) {
                    setStatus('expired')
                    return
                }

                // Increment scan count (fire and forget)
                incrementScanCount(shortCode!).catch(() => { })

                // Validate target_url is safe before redirecting
                const url = record.target_url
                if (!url.startsWith('http://') && !url.startsWith('https://')) {
                    setStatus('not_found')
                    return
                }

                // Redirect
                window.location.href = url
            } catch {
                setStatus('not_found')
            }
        }

        resolveRedirect()
    }, [shortCode, navigate])

    if (status === 'not_found') {
        return (
            <div className="min-h-screen flex items-center justify-center px-4">
                <div className="text-center max-w-sm animate-fade-in-up">
                    <div className="text-7xl mb-4">🔍</div>
                    <h1 className="font-display text-3xl font-bold text-white mb-2">QR Not Found</h1>
                    <p className="text-slate-400 text-sm mb-6">
                        The QR code <code className="text-brand-300 bg-brand-500/10 px-1.5 py-0.5 rounded font-mono text-xs">/r/{shortCode}</code> doesn't exist.
                    </p>
                    <a href="/" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-brand-500 to-accent-500 text-white font-semibold text-sm hover:opacity-90 transition-all">
                        Go Home
                    </a>
                </div>
            </div>
        )
    }

    if (status === 'expired') {
        return (
            <div className="min-h-screen flex items-center justify-center px-4">
                <div className="text-center max-w-sm animate-fade-in-up">
                    <div className="text-7xl mb-4">⏰</div>
                    <h1 className="font-display text-3xl font-bold text-white mb-2">QR Expired</h1>
                    <p className="text-slate-400 text-sm mb-6">
                        This QR code has expired and is no longer active.
                    </p>
                    <a href="/" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-brand-500 to-accent-500 text-white font-semibold text-sm hover:opacity-90 transition-all">
                        Create New QR
                    </a>
                </div>
            </div>
        )
    }

    // Loading / redirecting
    return (
        <div className="min-h-screen flex items-center justify-center px-4">
            <div className="text-center animate-fade-in">
                <div className="relative w-20 h-20 mx-auto mb-6">
                    <div className="absolute inset-0 rounded-full border-2 border-brand-500/20" />
                    <div className="absolute inset-0 rounded-full border-t-2 border-brand-400 animate-spin" />
                    <div className="absolute inset-3 rounded-full bg-brand-500/10 flex items-center justify-center">
                        <Loader2 size={20} className="text-brand-300 animate-spin" />
                    </div>
                </div>
                <p className="text-white font-semibold text-lg">Redirecting…</p>
                <p className="text-slate-500 text-sm mt-1">Taking you to your destination</p>
            </div>
        </div>
    )
}
