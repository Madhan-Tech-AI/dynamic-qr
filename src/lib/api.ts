import { supabase, type QRCode } from './supabase'
import { generateShortCode, generateEditToken, isSafeUrl } from './utils'

// ============================================================
// Types
// ============================================================
export type CreateQRParams = {
    targetUrl: string
    label?: string
    expiresAt?: string | null
}

export type CreateQRResult = {
    shortCode: string
    editToken: string
    shortUrl: string
    record: QRCode
}

export type UpdateQRParams = {
    shortCode: string
    newTargetUrl: string
    editToken: string
}

// ============================================================
// Create a new dynamic QR code
// ============================================================
export async function createQR(params: CreateQRParams): Promise<CreateQRResult> {
    const { targetUrl, label, expiresAt } = params

    if (!isSafeUrl(targetUrl)) {
        throw new Error('Invalid or unsafe URL. Please enter a valid http/https URL.')
    }

    const shortCode = generateShortCode()
    const editToken = generateEditToken()
    const appBase = import.meta.env.VITE_APP_BASE_URL || window.location.origin
    const shortUrl = `${appBase}/r/${shortCode}`

    const { data, error } = await supabase
        .from('qr_codes')
        .insert({
            short_code: shortCode,
            target_url: targetUrl,
            edit_token: editToken,
            label: label || null,
            expires_at: expiresAt || null,
        })
        .select()
        .single()

    if (error) throw new Error(`Database error: ${error.message}`)

    return {
        shortCode,
        editToken,
        shortUrl,
        record: data as QRCode,
    }
}

// ============================================================
// Get a QR code record by short_code
// ============================================================
export async function getQRByShortCode(shortCode: string): Promise<QRCode | null> {
    const { data, error } = await supabase
        .from('qr_codes')
        .select('*')
        .eq('short_code', shortCode)
        .single()

    if (error) {
        if (error.code === 'PGRST116') return null // not found
        throw new Error(`Database error: ${error.message}`)
    }
    return data as QRCode
}

// ============================================================
// Increment scan count via RPC
// ============================================================
export async function incrementScanCount(shortCode: string): Promise<void> {
    await supabase.rpc('increment_scan_count', { p_short_code: shortCode })
}

// ============================================================
// Update target URL (requires valid edit token)
// ============================================================
export async function updateQR(params: UpdateQRParams): Promise<QRCode> {
    const { shortCode, newTargetUrl, editToken } = params

    if (!isSafeUrl(newTargetUrl)) {
        throw new Error('Invalid or unsafe URL.')
    }

    // Fetch existing record
    const record = await getQRByShortCode(shortCode)
    if (!record) throw new Error('QR code not found.')

    // Validate token
    if (record.edit_token !== editToken) {
        throw new Error('Invalid edit token. Access denied.')
    }

    // Update target_url
    const { data, error } = await supabase
        .from('qr_codes')
        .update({ target_url: newTargetUrl })
        .eq('short_code', shortCode)
        .select()
        .single()

    if (error) throw new Error(`Update failed: ${error.message}`)
    return data as QRCode
}

// ============================================================
// Get ALL QR codes (for authenticated dashboard)
// ============================================================
export async function getAllQRCodes(): Promise<QRCode[]> {
    const { data, error } = await supabase
        .from('qr_codes')
        .select('*')
        .order('created_at', { ascending: false })

    if (error) throw new Error(`Database error: ${error.message}`)
    return (data ?? []) as QRCode[]
}

// ============================================================
// Update target URL directly (authenticated user, no token needed)
// ============================================================
export async function updateQRDirectly(shortCode: string, newTargetUrl: string): Promise<QRCode> {
    if (!isSafeUrl(newTargetUrl)) {
        throw new Error('Invalid or unsafe URL.')
    }

    const { data, error } = await supabase
        .from('qr_codes')
        .update({ target_url: newTargetUrl })
        .eq('short_code', shortCode)
        .select()
        .single()

    if (error) throw new Error(`Update failed: ${error.message}`)
    return data as QRCode
}
