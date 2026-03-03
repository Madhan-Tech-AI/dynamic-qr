import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import {
    Loader2, AlertCircle, QrCode, Search, RefreshCw,
    X, Edit3, ExternalLink, Scan, Download, Check, Copy,
    Link2, Zap
} from 'lucide-react'
import { getAllQRCodes, updateQRDirectly } from '../lib/api'
import { buildShortUrl, copyToClipboard } from '../lib/utils'
import { generateQRPng, downloadQRPng } from '../lib/qrService'
import { useToast, ToastContainer } from '../components/Toast'
import type { QRCode } from '../lib/supabase'

/** Normalise URL with auto-https prefix */
function normalizeUrl(raw: string): string {
    const t = raw.trim()
    if (!t) return t
    if (t.startsWith('http://') || t.startsWith('https://')) return t
    return `https://${t}`
}

function isValidUrl(url: string): boolean {
    try {
        const u = new URL(url)
        return u.protocol === 'http:' || u.protocol === 'https:'
    } catch {
        return false
    }
}

type QrWithImage = QRCode & { qrImage?: string | null }

export default function EditPage() {
    const toast = useToast()

    const [qrCodes, setQrCodes] = useState<QrWithImage[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [loadError, setLoadError] = useState('')
    const [searchQuery, setSearchQuery] = useState('')

    // Modal / popup state
    const [selectedQr, setSelectedQr] = useState<QrWithImage | null>(null)
    const [isUpdating, setIsUpdating] = useState(false)
    const [isDownloading, setIsDownloading] = useState(false)
    const [newUrl, setNewUrl] = useState('')
    const [urlError, setUrlError] = useState('')
    const [showUpdateForm, setShowUpdateForm] = useState(false)
    const [copied, setCopied] = useState(false)

    const modalRef = useRef<HTMLDivElement>(null)

    async function loadQRCodes() {
        setIsLoading(true)
        setLoadError('')
        try {
            const codes = await getAllQRCodes()
            setQrCodes(codes)
            // Load QR images in background
            codes.forEach(qr => loadQRImage(qr))
        } catch (err: any) {
            setLoadError(err?.message || 'Failed to load QR codes.')
        } finally {
            setIsLoading(false)
        }
    }

    async function loadQRImage(qr: QRCode) {
        try {
            const img = await generateQRPng({ url: buildShortUrl(qr.short_code), size: 200 })
            setQrCodes(prev => prev.map(q => q.short_code === qr.short_code ? { ...q, qrImage: img } : q))
            // Also update selected QR if open
            setSelectedQr(prev => prev && prev.short_code === qr.short_code ? { ...prev, qrImage: img } : prev)
        } catch {
            setQrCodes(prev => prev.map(q => q.short_code === qr.short_code ? { ...q, qrImage: null } : q))
        }
    }

    useEffect(() => { loadQRCodes() }, [])

    // Close modal on outside click
    useEffect(() => {
        function onKey(e: KeyboardEvent) { if (e.key === 'Escape') closeModal() }
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
    }, [])

    function openModal(qr: QrWithImage) {
        setSelectedQr(qr)
        setNewUrl('')
        setUrlError('')
        setShowUpdateForm(false)
        setCopied(false)
    }

    function closeModal() {
        setSelectedQr(null)
        setShowUpdateForm(false)
        setNewUrl('')
        setUrlError('')
    }

    async function handleUpdate() {
        if (!selectedQr) return
        const normalized = normalizeUrl(newUrl)
        if (!normalized) { setUrlError('URL is required.'); return }
        if (!isValidUrl(normalized)) { setUrlError('Enter a valid URL (e.g. www.example.com)'); return }

        setIsUpdating(true)
        try {
            const updated = await updateQRDirectly(selectedQr.short_code, normalized)
            const updatedWithImage: QrWithImage = { ...updated, qrImage: selectedQr.qrImage }
            setQrCodes(prev => prev.map(q => q.short_code === selectedQr.short_code ? updatedWithImage : q))
            setSelectedQr(updatedWithImage)
            setShowUpdateForm(false)
            setNewUrl('')
            toast.success('URL Updated!', 'The QR code now redirects to the new destination.')
        } catch (err: any) {
            toast.error('Update Failed', err?.message || 'Something went wrong.')
        } finally {
            setIsUpdating(false)
        }
    }

    async function handleDownload(qr: QrWithImage) {
        setIsDownloading(true)
        try {
            await downloadQRPng(
                { url: buildShortUrl(qr.short_code), size: 600 },
                `qr-${qr.short_code}.png`
            )
        } catch {
            toast.error('Download Failed', 'Could not download QR image.')
        } finally {
            setIsDownloading(false)
        }
    }

    async function handleCopy(text: string) {
        await copyToClipboard(text)
        setCopied(true)
        setTimeout(() => setCopied(false), 1800)
    }

    const filtered = qrCodes.filter(qr => {
        const q = searchQuery.toLowerCase()
        return (
            qr.short_code.toLowerCase().includes(q) ||
            qr.target_url.toLowerCase().includes(q) ||
            (qr.label ?? '').toLowerCase().includes(q)
        )
    })

    return (
        <div className="min-h-screen pt-24 pb-16 px-4">
            <ToastContainer toasts={toast.toasts} onDismiss={toast.dismiss} />

            {/* Modal overlay */}
            {selectedQr && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in"
                    onClick={(e) => { if (e.target === e.currentTarget) closeModal() }}
                >
                    <div
                        ref={modalRef}
                        className="w-full max-w-sm glass-strong rounded-3xl border border-white/10 shadow-2xl animate-fade-in-up overflow-hidden"
                    >
                        {/* Modal header */}
                        <div className="flex items-center justify-between px-6 pt-5 pb-3">
                            <div>
                                <h2 className="text-white font-bold text-lg">
                                    {selectedQr.label || `QR ${selectedQr.short_code}`}
                                </h2>
                                <p className="text-slate-500 text-xs mt-0.5 font-mono">{selectedQr.short_code}</p>
                            </div>
                            <button
                                onClick={closeModal}
                                className="text-slate-500 hover:text-white transition-colors p-1.5 rounded-lg hover:bg-white/5"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        {/* QR image */}
                        <div className="flex flex-col items-center py-6 bg-white/2 mx-4 rounded-2xl mb-4">
                            {selectedQr.qrImage ? (
                                <img
                                    src={selectedQr.qrImage}
                                    alt="QR Code"
                                    className="w-44 h-44"
                                    style={{ imageRendering: 'pixelated' }}
                                />
                            ) : (
                                <div className="w-44 h-44 flex items-center justify-center">
                                    <Loader2 size={28} className="text-slate-600 animate-spin" />
                                </div>
                            )}
                            <p className="text-slate-600 text-xs mt-3 flex items-center gap-1">
                                <Scan size={11} />
                                {selectedQr.scan_count} scan{selectedQr.scan_count !== 1 ? 's' : ''}
                            </p>
                        </div>

                        {/* Current URL */}
                        <div className="px-5 mb-4">
                            <p className="text-slate-500 text-[10px] uppercase tracking-wider font-semibold mb-1.5">Current Destination</p>
                            <div className="flex items-center gap-2 p-2.5 rounded-xl bg-white/3 border border-white/8">
                                <Link2 size={12} className="text-slate-500 shrink-0" />
                                <span className="text-slate-300 text-xs truncate flex-1">{selectedQr.target_url}</span>
                                <a
                                    href={selectedQr.target_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-slate-600 hover:text-slate-300 transition-colors shrink-0"
                                >
                                    <ExternalLink size={11} />
                                </a>
                            </div>
                        </div>

                        {/* Short URL */}
                        <div className="px-5 mb-5">
                            <p className="text-slate-500 text-[10px] uppercase tracking-wider font-semibold mb-1.5">Short URL (encoded in QR)</p>
                            <div className="flex items-center gap-2 p-2.5 rounded-xl bg-brand-500/8 border border-brand-500/15">
                                <span className="text-brand-300 text-xs font-mono flex-1 truncate">
                                    {buildShortUrl(selectedQr.short_code)}
                                </span>
                                <button
                                    onClick={() => handleCopy(buildShortUrl(selectedQr.short_code))}
                                    className="text-slate-500 hover:text-slate-200 transition-colors"
                                >
                                    {copied ? <Check size={11} className="text-emerald-400" /> : <Copy size={11} />}
                                </button>
                            </div>
                        </div>

                        {/* Update URL form */}
                        {showUpdateForm && (
                            <div className="px-5 mb-4 animate-fade-in">
                                <label className="block text-xs text-slate-400 mb-1.5 font-medium">
                                    New Destination URL
                                </label>
                                <input
                                    type="text"
                                    value={newUrl}
                                    onChange={(e) => { setNewUrl(e.target.value); setUrlError('') }}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') handleUpdate()
                                        if (e.key === 'Escape') { setShowUpdateForm(false); setNewUrl('') }
                                    }}
                                    placeholder="www.new-destination.com"
                                    className="input-dark w-full rounded-xl px-4 py-2.5 text-sm"
                                    autoFocus
                                />
                                {urlError && (
                                    <p className="text-red-400 text-xs mt-1.5 flex items-center gap-1">
                                        <AlertCircle size={11} />{urlError}
                                    </p>
                                )}
                                <p className="text-slate-600 text-xs mt-1.5">https:// is added automatically</p>
                            </div>
                        )}

                        {/* Action buttons */}
                        <div className="px-5 pb-5 space-y-2.5">
                            {!showUpdateForm ? (
                                <button
                                    onClick={() => setShowUpdateForm(true)}
                                    className="btn-shimmer w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-brand-500 to-accent-500 text-white font-bold text-sm hover:opacity-90 transition-all"
                                >
                                    <Edit3 size={15} />
                                    Update URL
                                </button>
                            ) : (
                                <div className="flex gap-2">
                                    <button
                                        onClick={handleUpdate}
                                        disabled={isUpdating}
                                        className="flex-1 flex items-center justify-center gap-1.5 py-3 rounded-xl bg-gradient-to-r from-brand-500 to-accent-500 text-white font-bold text-sm hover:opacity-90 transition-all disabled:opacity-50"
                                    >
                                        {isUpdating
                                            ? <><Loader2 size={14} className="animate-spin" />Saving…</>
                                            : <>Save New URL</>}
                                    </button>
                                    <button
                                        onClick={() => { setShowUpdateForm(false); setNewUrl('') }}
                                        className="px-4 py-3 rounded-xl glass border border-white/10 text-slate-400 hover:text-white text-sm transition-all"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            )}

                            <button
                                onClick={() => handleDownload(selectedQr)}
                                disabled={isDownloading}
                                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl glass border border-white/8 text-slate-300 hover:text-white text-sm font-medium transition-all disabled:opacity-50"
                            >
                                {isDownloading
                                    ? <><Loader2 size={14} className="animate-spin" />Downloading…</>
                                    : <><Download size={14} />Download QR PNG</>}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Page content */}
            <div className="max-w-4xl mx-auto">
                {/* Header */}
                <div className="mb-8 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-3 mb-1">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-500/20 to-accent-500/20 flex items-center justify-center">
                                <QrCode size={18} className="text-brand-300" />
                            </div>
                            <div>
                                <h1 className="font-display text-2xl font-bold text-white">My QR Codes</h1>
                                <p className="text-slate-500 text-xs">Click a QR to update its destination URL</p>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <button
                            onClick={loadQRCodes}
                            disabled={isLoading}
                            className="flex items-center gap-1.5 px-3 py-2 rounded-lg glass border border-white/8 text-slate-400 hover:text-white text-xs font-medium transition-all disabled:opacity-50"
                        >
                            <RefreshCw size={13} className={isLoading ? 'animate-spin' : ''} />
                            Refresh
                        </button>
                        <Link
                            to="/create"
                            className="btn-shimmer flex items-center gap-1.5 px-4 py-2 rounded-lg bg-gradient-to-r from-brand-500 to-accent-500 text-white text-xs font-semibold hover:opacity-90 transition-opacity"
                        >
                            <Zap size={13} />
                            New QR
                        </Link>
                    </div>
                </div>

                {/* Search */}
                {qrCodes.length > 0 && (
                    <div className="relative mb-6">
                        <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search QR codes…"
                            className="input-dark w-full rounded-xl pl-10 pr-4 py-2.5 text-sm"
                        />
                    </div>
                )}

                {/* Loading */}
                {isLoading && (
                    <div className="flex flex-col items-center justify-center py-24 gap-3">
                        <div className="relative w-12 h-12">
                            <div className="absolute inset-0 rounded-full border-2 border-brand-500/20" />
                            <div className="absolute inset-0 rounded-full border-t-2 border-brand-400 animate-spin" />
                        </div>
                        <p className="text-slate-500 text-sm">Loading your QR codes…</p>
                    </div>
                )}

                {/* Error */}
                {!isLoading && loadError && (
                    <div className="flex items-center gap-3 p-4 rounded-xl bg-red-500/10 border border-red-500/20">
                        <AlertCircle size={16} className="text-red-400 shrink-0" />
                        <p className="text-red-400 text-sm">{loadError}</p>
                    </div>
                )}

                {/* Empty state */}
                {!isLoading && !loadError && qrCodes.length === 0 && (
                    <div className="flex flex-col items-center justify-center py-24 gap-4 animate-fade-in-up">
                        <div className="w-20 h-20 rounded-2xl bg-brand-500/10 flex items-center justify-center">
                            <QrCode size={36} className="text-brand-400/50" />
                        </div>
                        <div className="text-center">
                            <p className="text-white font-semibold text-lg mb-1">No QR Codes Yet</p>
                            <p className="text-slate-500 text-sm mb-5">Generate your first dynamic QR code.</p>
                        </div>
                        <Link
                            to="/create"
                            className="btn-shimmer px-6 py-3 rounded-xl bg-gradient-to-r from-brand-500 to-accent-500 text-white font-semibold text-sm hover:opacity-90 transition-opacity"
                        >
                            Generate QR Code
                        </Link>
                    </div>
                )}

                {/* QR Grid */}
                {!isLoading && !loadError && filtered.length > 0 && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 animate-fade-in-up">
                        {filtered.map((qr) => (
                            <button
                                key={qr.short_code}
                                onClick={() => openModal(qr)}
                                className="group glass-strong rounded-2xl border border-white/8 hover:border-brand-500/40 transition-all duration-200 overflow-hidden text-left hover:shadow-lg hover:shadow-brand-500/10 hover:-translate-y-0.5"
                            >
                                {/* QR image area */}
                                <div className="aspect-square bg-white/3 flex items-center justify-center p-4 border-b border-white/5">
                                    {qr.qrImage ? (
                                        <img
                                            src={qr.qrImage}
                                            alt={`QR for ${qr.label || qr.short_code}`}
                                            className="w-full h-full object-contain"
                                            style={{ imageRendering: 'pixelated' }}
                                        />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center">
                                            <Loader2 size={20} className="text-slate-600 animate-spin" />
                                        </div>
                                    )}
                                </div>

                                {/* Card info */}
                                <div className="p-3">
                                    <p className="text-white text-xs font-semibold truncate">
                                        {qr.label || qr.short_code}
                                    </p>
                                    <p className="text-slate-500 text-[10px] truncate mt-0.5">
                                        {qr.target_url.replace(/^https?:\/\//, '')}
                                    </p>
                                    <div className="flex items-center gap-1 mt-2">
                                        <Scan size={9} className="text-slate-600" />
                                        <span className="text-slate-600 text-[10px]">{qr.scan_count} scans</span>
                                        <span className="ml-auto text-[10px] text-brand-400 opacity-0 group-hover:opacity-100 transition-opacity font-medium">
                                            Edit →
                                        </span>
                                    </div>
                                </div>
                            </button>
                        ))}
                    </div>
                )}

                {!isLoading && !loadError && qrCodes.length > 0 && filtered.length === 0 && (
                    <p className="text-center text-slate-500 text-sm py-16">No QR codes match your search.</p>
                )}
            </div>
        </div>
    )
}
