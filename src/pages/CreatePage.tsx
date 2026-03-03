import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Link2, Zap, Loader2, AlertCircle, Download, Edit3, Copy, Check } from 'lucide-react'
import { createQR } from '../lib/api'
import { generateQRPng, checkServiceHealth, downloadQRPng } from '../lib/qrService'
import { buildShortUrl, copyToClipboard } from '../lib/utils'
import { useToast, ToastContainer } from '../components/Toast'
import type { QRCode } from '../lib/supabase'

/** Auto-prefix URL with https:// if missing protocol */
function normalizeUrl(raw: string): string {
    const trimmed = raw.trim()
    if (!trimmed) return trimmed
    if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) return trimmed
    return `https://${trimmed}`
}

export default function CreatePage() {
    const toast = useToast()
    const navigate = useNavigate()

    const [targetUrl, setTargetUrl] = useState('')
    const [urlError, setUrlError] = useState('')
    const [isGenerating, setIsGenerating] = useState(false)
    const [serviceOnline, setServiceOnline] = useState<boolean | null>(null)
    const [isDownloading, setIsDownloading] = useState(false)
    const [copied, setCopied] = useState(false)

    // Generated result
    const [qrImage, setQrImage] = useState<string | null>(null)
    const [createdRecord, setCreatedRecord] = useState<QRCode | null>(null)

    useEffect(() => {
        checkServiceHealth().then(setServiceOnline)
    }, [])

    function validate(): string | null {
        const normalized = normalizeUrl(targetUrl)
        if (!normalized) return 'Please enter a URL.'
        try {
            const u = new URL(normalized)
            if (u.protocol !== 'http:' && u.protocol !== 'https:') return 'URL must start with http:// or https://'
            return null
        } catch {
            return 'Please enter a valid URL (e.g. www.example.com)'
        }
    }

    async function handleGenerate() {
        const err = validate()
        if (err) { setUrlError(err); return }

        const normalized = normalizeUrl(targetUrl)
        setUrlError('')
        setIsGenerating(true)

        try {
            // 1. Create DB record (short code, redirect)
            const result = await createQR({ targetUrl: normalized })
            const shortUrl = buildShortUrl(result.shortCode)

            // 2. Generate QR image for the SHORT URL (dynamic redirect)
            const png = await generateQRPng({ url: shortUrl, size: 300 })

            setCreatedRecord(result.record)
            setQrImage(png)
            toast.success('QR Generated!', 'Download it and scan to test.')
        } catch (err: any) {
            toast.error('Failed', err?.message || 'Something went wrong.')
        } finally {
            setIsGenerating(false)
        }
    }

    async function handleDownload() {
        if (!createdRecord) return
        setIsDownloading(true)
        try {
            await downloadQRPng(
                { url: buildShortUrl(createdRecord.short_code), size: 600 },
                `qr-${createdRecord.short_code}.png`
            )
        } catch {
            toast.error('Download Failed', 'Could not download the QR image.')
        } finally {
            setIsDownloading(false)
        }
    }

    async function handleCopyUrl() {
        if (!createdRecord) return
        await copyToClipboard(buildShortUrl(createdRecord.short_code))
        setCopied(true)
        setTimeout(() => setCopied(false), 1800)
    }

    function handleReset() {
        setQrImage(null)
        setCreatedRecord(null)
        setTargetUrl('')
        setUrlError('')
    }

    const isLocalhost = (import.meta.env.VITE_APP_BASE_URL || '').includes('localhost')

    return (
        <div className="min-h-screen pt-24 pb-16 px-4">
            <ToastContainer toasts={toast.toasts} onDismiss={toast.dismiss} />

            <div className="max-w-md mx-auto">
                {/* Header */}
                <div className="mb-8 text-center">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-brand-500/20 to-accent-500/20 border border-brand-500/20 flex items-center justify-center mx-auto mb-4">
                        <Zap size={24} className="text-brand-300" />
                    </div>
                    <h1 className="font-display text-3xl font-bold text-white">Generate QR Code</h1>
                    <p className="text-slate-500 text-sm mt-1">Enter a URL to create a dynamic QR code</p>
                </div>

                {/* Service offline warning */}
                {serviceOnline === false && (
                    <div className="flex items-start gap-3 p-4 rounded-xl bg-yellow-500/10 border border-yellow-500/20 mb-5 animate-fade-in">
                        <AlertCircle size={16} className="text-yellow-400 mt-0.5 shrink-0" />
                        <div>
                            <p className="text-sm font-semibold text-yellow-300">Python QR Service Offline</p>
                            <p className="text-xs text-yellow-500/80 mt-0.5">
                                Start it: <code className="bg-black/30 px-1 rounded">cd qr-service &amp;&amp; python app.py</code>
                            </p>
                        </div>
                    </div>
                )}

                {/* Localhost warning */}
                {isLocalhost && serviceOnline !== false && (
                    <div className="flex items-start gap-3 p-4 rounded-xl bg-orange-500/10 border border-orange-500/20 mb-5 animate-fade-in">
                        <AlertCircle size={16} className="text-orange-400 mt-0.5 shrink-0" />
                        <div>
                            <p className="text-sm font-semibold text-orange-300">Phone Scanning Won't Work on Localhost</p>
                            <p className="text-xs text-orange-400/70 mt-0.5">
                                Run <code className="bg-black/30 px-1 rounded">ngrok http 5173</code> and update <code className="bg-black/30 px-1 rounded">VITE_APP_BASE_URL</code> in <code className="bg-black/30 px-1 rounded">.env</code> to your ngrok URL.
                            </p>
                        </div>
                    </div>
                )}

                {/* ── RESULT STATE ── */}
                {qrImage && createdRecord ? (
                    <div className="glass-strong rounded-2xl border border-white/8 overflow-hidden animate-fade-in-up">
                        {/* QR Image */}
                        <div className="flex flex-col items-center justify-center p-8 bg-white/2">
                            <img
                                src={qrImage}
                                alt="Generated QR Code"
                                className="w-52 h-52 rounded-xl shadow-2xl"
                                style={{ imageRendering: 'pixelated' }}
                            />
                            <p className="text-slate-600 text-xs mt-4 text-center">
                                Scan to go to: <span className="text-slate-400">{createdRecord.target_url}</span>
                            </p>
                        </div>

                        {/* Info + actions */}
                        <div className="p-5 space-y-4">
                            {/* Short URL */}
                            <div className="flex items-center gap-2 p-3 rounded-xl bg-brand-500/8 border border-brand-500/15">
                                <Link2 size={13} className="text-brand-400 shrink-0" />
                                <span className="text-brand-300 text-xs font-mono flex-1 truncate">
                                    {buildShortUrl(createdRecord.short_code)}
                                </span>
                                <button
                                    onClick={handleCopyUrl}
                                    className="text-slate-500 hover:text-slate-200 transition-colors shrink-0"
                                    title="Copy redirect URL"
                                >
                                    {copied
                                        ? <Check size={13} className="text-emerald-400" />
                                        : <Copy size={13} />}
                                </button>
                            </div>

                            {/* Download button */}
                            <button
                                onClick={handleDownload}
                                disabled={isDownloading}
                                id="download-qr"
                                className="btn-shimmer w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-gradient-to-r from-brand-500 to-accent-500 text-white font-bold text-sm shadow-lg hover:opacity-90 transition-all disabled:opacity-50"
                            >
                                {isDownloading
                                    ? <><Loader2 size={16} className="animate-spin" />Downloading…</>
                                    : <><Download size={16} />Download QR as PNG</>}
                            </button>

                            {/* Secondary actions */}
                            <div className="flex gap-2">
                                <button
                                    onClick={handleReset}
                                    className="flex-1 py-2.5 rounded-xl glass border border-white/10 text-slate-400 hover:text-white text-sm font-medium transition-all"
                                >
                                    New QR
                                </button>
                                <button
                                    onClick={() => navigate('/edit')}
                                    className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl glass border border-white/10 text-slate-400 hover:text-white text-sm font-medium transition-all"
                                >
                                    <Edit3 size={13} />
                                    Edit QRs
                                </button>
                            </div>
                        </div>
                    </div>
                ) : (
                    /* ── INPUT STATE ── */
                    <div className="glass-strong rounded-2xl p-7 border border-white/8 animate-fade-in-up">
                        <div className="space-y-5">
                            <div>
                                <label className="block text-xs text-slate-400 mb-1.5 font-medium">
                                    Destination URL <span className="text-red-400">*</span>
                                </label>
                                <div className="relative">
                                    <Link2 size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
                                    <input
                                        id="target-url"
                                        type="text"
                                        value={targetUrl}
                                        onChange={(e) => { setTargetUrl(e.target.value); setUrlError('') }}
                                        onKeyDown={(e) => e.key === 'Enter' && handleGenerate()}
                                        placeholder="www.example.com"
                                        className="input-dark w-full rounded-xl pl-10 pr-4 py-3 text-sm"
                                        autoFocus
                                    />
                                </div>
                                {urlError && (
                                    <p className="text-red-400 text-xs mt-1.5 flex items-center gap-1">
                                        <AlertCircle size={11} />{urlError}
                                    </p>
                                )}
                                <p className="text-slate-600 text-xs mt-1.5">
                                    No need to type https:// — we'll add it automatically
                                </p>
                            </div>

                            <button
                                id="generate-qr"
                                onClick={handleGenerate}
                                disabled={isGenerating || serviceOnline === false}
                                className="btn-shimmer w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-gradient-to-r from-brand-500 to-accent-500 text-white font-bold text-sm shadow-lg hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {isGenerating
                                    ? <><Loader2 size={16} className="animate-spin" />Generating…</>
                                    : <><Zap size={16} />Generate QR Code</>}
                            </button>
                        </div>

                        <div className="mt-6 pt-5 border-t border-white/5 flex items-center justify-between">
                            <p className="text-slate-600 text-xs">Already have QR codes?</p>
                            <Link to="/edit" className="text-brand-400 hover:text-brand-300 text-xs font-medium transition-colors flex items-center gap-1">
                                <Edit3 size={11} />
                                View &amp; Edit QRs
                            </Link>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}
