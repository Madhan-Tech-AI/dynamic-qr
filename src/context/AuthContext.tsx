import { createContext, useContext, useState, useCallback, type ReactNode } from 'react'
import { login as authLogin, logout as authLogout, isLoggedIn } from '../lib/auth'

type AuthContextValue = {
    isAuthenticated: boolean
    login: (email: string, password: string) => boolean
    logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
    const [isAuthenticated, setIsAuthenticated] = useState(isLoggedIn)

    const login = useCallback((email: string, password: string): boolean => {
        const success = authLogin(email, password)
        if (success) setIsAuthenticated(true)
        return success
    }, [])

    const logout = useCallback(() => {
        authLogout()
        setIsAuthenticated(false)
    }, [])

    return (
        <AuthContext.Provider value={{ isAuthenticated, login, logout }}>
            {children}
        </AuthContext.Provider>
    )
}

export function useAuth(): AuthContextValue {
    const ctx = useContext(AuthContext)
    if (!ctx) throw new Error('useAuth must be used within AuthProvider')
    return ctx
}
