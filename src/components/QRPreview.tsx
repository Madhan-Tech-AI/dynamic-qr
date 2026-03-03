import { useState } from 'react'
import { Download, Copy, Check, Loader2, ImageIcon } from 'lucide-react'
import { downloadQRPng, downloadQRSvgFile, type QROptions } from '../lib/qrService'
import { copyToClipboard } from '../lib/utils'

type QRPreviewProps = {
    imageData: string | null   // base64 PNG data URI
    svgData: string | null
    shortUrl: string
    qrOptions: QROptions
    isLoading?: boolean
    label?: string
}

export default function QRPreview({
    imageData,
    svgData,
    shortUrl,
    qrOptions,
    isLoading = false,
    label,
}: QRPreviewProps) {
    const [copied, setCopied] = useState(false)
    const [downloading, setDownloading] = useState(false)

    async function handleCopyUrl() {
        const ok = await copyToClipboard(shortUrl)
        if (ok) {
            setCopied(true)
            setTimeout(() => setCopied(false), 2500)
        }
    }

    async function handleDownloadPng() {
        if (!qrOptions.url) return
        setDownloading(true)
        try {
            await downloadQRPng({ ...qrOptions, size: 600 }, `${label || 'qrcode'}.png`)
        } catch (e) {
            console.error(e)
        } finally {
            setDownloading(false)
        }
    }

    function handleDownloadSvg() {
        if (!svgData) return
        downloadQRSvgFile(svgData, `${label || 'qrcode'}.svg`)
    }

    return (
        <div className="flex flex-col items-center gap-5">
            {/* QR Display */}
            <div
                className="relative rounded-2xl overflow-hidden shadow-2xl"
                style={{ width: 240, height: 240 }}
            >
                {/* Background checkerboard for transparent logos */}
                <div
                    className="absolute inset-0"
                    style={{
                        background: qrOptions.bgColor || '#ffffff',
                    }}
                />

                {isLoading ? (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3" style={{ background: qrOptions.bgColor || '#ffffff' }}>
                        <Loader2 size={32} className="text-brand-400 animate-spin" />
                        <span className="text-xs text-slate-500">Generating QR…</span>
                    </div>
                ) : imageData ? (
                    <img
                        src={imageData}
                        alt="Generated QR Code"
                        className="absolute inset-0 w-full h-full object-contain"
                    />
                ) : (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
                        <ImageIcon size={36} className="text-slate-600" />
                        <span className="text-xs text-slate-500 text-center px-4">
                            Your QR will appear here
                        </span>
                    </div>
                )}

                {/* Animated border when loaded */}
                {imageData && !isLoading && (
                    <div className="absolute inset-0 rounded-2xl ring-2 ring-brand-500/30 animate-pulse-glow pointer-events-none" />
                )}
            </div>

            {/* Short URL display */}
            {shortUrl && (
                <div className="w-full">
                    <div className="flex items-center gap-2 glass rounded-xl px-3 py-2">
                        <p className="flex-1 text-xs text-brand-300 font-mono truncate">{shortUrl}</p>
                        <button
                            onClick={handleCopyUrl}
                            className="shrink-0 flex items-center gap-1.5 px-2 py-1 rounded-lg hover:bg-white/10 transition-colors text-slate-400 hover:text-white"
                            title="Copy short URL"
                        >
                            {copied ? (
                                <Check size={14} className="text-emerald-400" />
                            ) : (
                                <Copy size={14} />
                            )}
                            <span className="text-xs">{copied ? 'Copied!' : 'Copy'}</span>
                        </button>
                    </div>
                </div>
            )}

            {/* Download buttons */}
            {imageData && (
                <div className="flex gap-2 w-full">
                    <button
                        onClick={handleDownloadPng}
                        disabled={downloading}
                        className="flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-xl glass border border-white/10 hover:border-brand-500/40 text-sm font-medium text-slate-300 hover:text-white transition-all"
                    >
                        {downloading ? (
                            <Loader2 size={14} className="animate-spin" />
                        ) : (
                            <Download size={14} />
                        )}
                        PNG
                    </button>
                    <button
                        onClick={handleDownloadSvg}
                        disabled={!svgData}
                        className="flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-xl glass border border-white/10 hover:border-accent-500/40 text-sm font-medium text-slate-300 hover:text-white transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                        <Download size={14} />
                        SVG
                    </button>
                </div>
            )}
        </div>
    )
}
