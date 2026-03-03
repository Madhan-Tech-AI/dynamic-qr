/**
 * Simple authentication module for single-user QR app.
 * Credentials are hardcoded; session is stored in localStorage.
 */

const VALID_EMAIL = 'madhan@gmail.com'
const VALID_PASSWORD = 'Madhan@2407'
const SESSION_KEY = 'qr_auth_session'

export type AuthSession = {
    email: string
    loginAt: number
}

/** Attempt login. Returns true on success, false on wrong credentials. */
export function login(email: string, password: string): boolean {
    if (email.trim().toLowerCase() === VALID_EMAIL && password === VALID_PASSWORD) {
        const session: AuthSession = { email: VALID_EMAIL, loginAt: Date.now() }
        localStorage.setItem(SESSION_KEY, JSON.stringify(session))
        return true
    }
    return false
}

/** Clear the session (logout). */
export function logout(): void {
    localStorage.removeItem(SESSION_KEY)
}

/** Check if user is currently authenticated. */
export function isLoggedIn(): boolean {
    return getSession() !== null
}

/** Get the current session, or null if not logged in. */
export function getSession(): AuthSession | null {
    try {
        const raw = localStorage.getItem(SESSION_KEY)
        if (!raw) return null
        return JSON.parse(raw) as AuthSession
    } catch {
        return null
    }
}
