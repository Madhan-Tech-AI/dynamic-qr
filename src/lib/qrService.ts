/**
 * QR Generation Service Client
 * Calls the Python Flask service running at VITE_QR_SERVICE_URL (default: http://localhost:5001)
 */

export type QROptions = {
    url: string
    fgColor?: string
    bgColor?: string
    size?: number
    rounded?: boolean
    logoBase64?: string | null
    errorCorrection?: 'L' | 'M' | 'Q' | 'H'
}

function getServiceUrl(): string {
    return import.meta.env.VITE_QR_SERVICE_URL || 'http://localhost:5001'
}

/** Generate QR code PNG and return base64 data URI */
export async function generateQRPng(opts: QROptions): Promise<string> {
    const base = getServiceUrl()
    const res = await fetch(`${base}/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            url: opts.url,
            fg_color: opts.fgColor ?? '#000000',
            bg_color: opts.bgColor ?? '#FFFFFF',
            size: opts.size ?? 300,
            rounded: opts.rounded ?? true,
            logo_base64: opts.logoBase64 ?? null,
            error_correction: opts.errorCorrection ?? 'H',
        }),
    })
    if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.error || 'QR service error')
    }
    const data = await res.json()
    return data.image as string
}

/** Generate QR code SVG and return SVG string */
export async function generateQRSvg(opts: QROptions): Promise<string> {
    const base = getServiceUrl()
    const res = await fetch(`${base}/generate/svg`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            url: opts.url,
            fg_color: opts.fgColor ?? '#000000',
            bg_color: opts.bgColor ?? '#FFFFFF',
        }),
    })
    if (!res.ok) throw new Error('QR SVG service error')
    const data = await res.json()
    return data.svg as string
}

/** Download QR as PNG directly from Flask (high-res 600px) */
export async function downloadQRPng(opts: QROptions, filename = 'qrcode.png'): Promise<void> {
    const base = getServiceUrl()
    const res = await fetch(`${base}/download/png`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            url: opts.url,
            fg_color: opts.fgColor ?? '#000000',
            bg_color: opts.bgColor ?? '#FFFFFF',
            size: 600,
            rounded: opts.rounded ?? true,
        }),
    })
    if (!res.ok) throw new Error('Download failed')
    const blob = await res.blob()
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    a.click()
    URL.revokeObjectURL(url)
}

/** Download QR as SVG file */
export function downloadQRSvgFile(svgString: string, filename = 'qrcode.svg'): void {
    const blob = new Blob([svgString], { type: 'image/svg+xml' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    a.click()
    URL.revokeObjectURL(url)
}

/** Check if QR service is reachable */
export async function checkServiceHealth(): Promise<boolean> {
    try {
        const res = await fetch(`${getServiceUrl()}/health`, { signal: AbortSignal.timeout(3000) })
        return res.ok
    } catch {
        return false
    }
}
