/**
 * Utility helpers: short code & edit token generation, URL validation
 */

/** Generate a random alphanumeric short code (8 chars) */
export function generateShortCode(): string {
    const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
    const arr = new Uint8Array(8)
    crypto.getRandomValues(arr)
    return Array.from(arr).map((b) => chars[b % chars.length]).join('')
}

/** Generate a cryptographically secure edit token (48 hex chars) */
export function generateEditToken(): string {
    const arr = new Uint8Array(24)
    crypto.getRandomValues(arr)
    return Array.from(arr).map((b) => b.toString(16).padStart(2, '0')).join('')
}

/** Validate a URL string */
export function isValidUrl(url: string): boolean {
    try {
        const parsed = new URL(url)
        return parsed.protocol === 'http:' || parsed.protocol === 'https:'
    } catch {
        return false
    }
}

/** Prevent open-redirect to non-HTTP(S) URLs */
export function isSafeUrl(url: string): boolean {
    if (!isValidUrl(url)) return false
    const lower = url.toLowerCase()
    // Block javascript:, data:, file:, etc.
    return lower.startsWith('http://') || lower.startsWith('https://')
}

/** Get the base app URL (used to build the short redirect URL) */
export function getAppBaseUrl(): string {
    return import.meta.env.VITE_APP_BASE_URL || window.location.origin
}

/** Build the full redirect short URL from a short code */
export function buildShortUrl(shortCode: string): string {
    return `${getAppBaseUrl()}/r/${shortCode}`
}

/** Format a date string nicely */
export function formatDate(dateStr: string): string {
    return new Intl.DateTimeFormat('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    }).format(new Date(dateStr))
}

/** Copy text to clipboard, return success boolean */
export async function copyToClipboard(text: string): Promise<boolean> {
    try {
        await navigator.clipboard.writeText(text)
        return true
    } catch {
        return false
    }
}

/** Truncate URL for display */
export function truncateUrl(url: string, max = 50): string {
    return url.length > max ? url.slice(0, max) + '…' : url
}
