import { useState } from 'react'
import { Copy, Check, Eye, EyeOff, Edit3, ExternalLink, Shield } from 'lucide-react'
import { copyToClipboard, formatDate, buildShortUrl } from '../lib/utils'
import type { QRCode } from '../lib/supabase'

type ResultCardProps = {
    record: QRCode
    editToken: string
    qrImageData: string | null
}

export default function ResultCard({ record, editToken }: ResultCardProps) {
    const [tokenVisible, setTokenVisible] = useState(false)
    const [copiedToken, setCopiedToken] = useState(false)
    const [copiedUrl, setCopiedUrl] = useState(false)

    const shortUrl = buildShortUrl(record.short_code)

    async function handleCopyToken() {
        const ok = await copyToClipboard(editToken)
        if (ok) { setCopiedToken(true); setTimeout(() => setCopiedToken(false), 2500) }
    }
    async function handleCopyUrl() {
        const ok = await copyToClipboard(shortUrl)
        if (ok) { setCopiedUrl(true); setTimeout(() => setCopiedUrl(false), 2500) }
    }

    return (
        <div className="space-y-4 animate-fade-in-up">
            {/* Success header */}
            <div className="flex items-center gap-3 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                <div className="w-9 h-9 rounded-full bg-emerald-500/20 flex items-center justify-center">
                    <Check size={18} className="text-emerald-400" />
                </div>
                <div>
                    <p className="text-sm font-semibold text-emerald-300">QR Code Created!</p>
                    <p className="text-xs text-emerald-500/80">Share the short URL or scan the QR</p>
                </div>
            </div>

            {/* Short URL */}
            <div>
                <label className="block text-xs text-slate-400 mb-1.5 font-medium">Short URL</label>
                <div className="flex items-center gap-2 glass rounded-xl px-3 py-2 border border-white/10">
                    <span className="flex-1 text-sm text-brand-300 font-mono truncate">{shortUrl}</span>
                    <button onClick={handleCopyUrl} className="shrink-0 flex items-center gap-1.5 px-2 py-1 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition-all text-xs">
                        {copiedUrl ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
                        {copiedUrl ? 'Copied' : 'Copy'}
                    </button>
                    <a href={shortUrl} target="_blank" rel="noopener noreferrer" className="shrink-0 text-slate-500 hover:text-white transition-colors">
                        <ExternalLink size={13} />
                    </a>
                </div>
            </div>

            {/* Target URL */}
            <div>
                <label className="block text-xs text-slate-400 mb-1.5 font-medium">Destination</label>
                <p className="text-xs text-slate-300 glass rounded-xl px-3 py-2 border border-white/10 truncate">
                    {record.target_url}
                </p>
            </div>

            {/* Edit Token – critical security info */}
            <div className="p-4 rounded-xl border border-yellow-500/20 bg-yellow-500/5">
                <div className="flex items-start gap-2 mb-3">
                    <Shield size={14} className="text-yellow-400 mt-0.5 shrink-0" />
                    <div>
                        <p className="text-xs font-semibold text-yellow-300">Save Your Edit Token</p>
                        <p className="text-xs text-yellow-500/70 mt-0.5">This token is required to update the QR's target URL later. It cannot be recovered!</p>
                    </div>
                </div>
                <div className="flex items-center gap-2 glass rounded-xl px-3 py-2 border border-yellow-500/20">
                    <span className="flex-1 text-xs font-mono text-slate-300 truncate">
                        {tokenVisible ? editToken : '•'.repeat(editToken.length)}
                    </span>
                    <button onClick={() => setTokenVisible(!tokenVisible)} className="shrink-0 text-slate-500 hover:text-white transition-colors">
                        {tokenVisible ? <EyeOff size={13} /> : <Eye size={13} />}
                    </button>
                    <button onClick={handleCopyToken} className="shrink-0 flex items-center gap-1.5 px-2 py-1 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition-all text-xs">
                        {copiedToken ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
                        {copiedToken ? 'Copied' : 'Copy'}
                    </button>
                </div>
            </div>

            {/* Meta */}
            <div className="grid grid-cols-2 gap-2 text-xs text-slate-500">
                <div>Created: <span className="text-slate-400">{formatDate(record.created_at)}</span></div>
                <div>Scans: <span className="text-slate-400">{record.scan_count}</span></div>
            </div>

            {/* Edit button */}
            <a
                href={`/edit/${record.short_code}`}
                className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl glass border border-white/10 hover:border-brand-500/40 text-sm font-medium text-slate-300 hover:text-white transition-all"
            >
                <Edit3 size={14} />
                Edit Destination URL
            </a>
        </div>
    )
}
