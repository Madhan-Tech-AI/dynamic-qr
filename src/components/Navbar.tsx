import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Zap, Menu, X, LogOut } from 'lucide-react'
import { useState } from 'react'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
    const [open, setOpen] = useState(false)
    const loc = useLocation()
    const navigate = useNavigate()
    const { logout } = useAuth()

    const isActive = (path: string) =>
        loc.pathname === path ? 'text-white' : 'text-slate-400 hover:text-white'

    function handleLogout() {
        logout()
        navigate('/login', { replace: true })
    }

    return (
        <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-white/5">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    {/* Logo */}
                    <Link to="/" className="flex items-center gap-2 group">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-500 to-accent-500 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                            <Zap size={16} className="text-white" fill="white" />
                        </div>
                        <span className="font-display font-bold text-xl text-white">
                            QR<span className="gradient-text">Forge</span>
                        </span>
                    </Link>

                    {/* Desktop nav */}
                    <div className="hidden md:flex items-center gap-6">
                        <Link to="/" className={`text-sm font-medium transition-colors ${isActive('/')}`}>Home</Link>
                        <Link to="/create" className={`text-sm font-medium transition-colors ${isActive('/create')}`}>Create QR</Link>
                        <Link to="/edit" className={`text-sm font-medium transition-colors ${isActive('/edit')}`}>Edit QR</Link>
                    </div>

                    {/* Desktop right side */}
                    <div className="hidden md:flex items-center gap-3">
                        <Link
                            to="/create"
                            className="btn-shimmer px-4 py-2 rounded-lg bg-gradient-to-r from-brand-500 to-accent-500 text-white text-sm font-semibold hover:opacity-90 transition-opacity shadow-lg"
                        >
                            Create Free QR
                        </Link>
                        <button
                            onClick={handleLogout}
                            className="flex items-center gap-1.5 px-3 py-2 rounded-lg glass border border-white/8 text-slate-400 hover:text-white text-sm font-medium transition-all"
                            title="Sign out"
                        >
                            <LogOut size={14} />
                            <span className="hidden lg:inline">Logout</span>
                        </button>
                    </div>

                    {/* Mobile menu toggle */}
                    <button
                        className="md:hidden text-slate-400 hover:text-white transition-colors"
                        onClick={() => setOpen(!open)}
                        aria-label="Toggle menu"
                    >
                        {open ? <X size={22} /> : <Menu size={22} />}
                    </button>
                </div>
            </div>

            {/* Mobile menu */}
            {open && (
                <div className="md:hidden glass-strong border-t border-white/5 px-4 py-4 space-y-3 animate-fade-in">
                    <Link to="/" onClick={() => setOpen(false)} className="block text-sm text-slate-300 hover:text-white py-2">Home</Link>
                    <Link to="/create" onClick={() => setOpen(false)} className="block text-sm text-slate-300 hover:text-white py-2">Create QR</Link>
                    <Link to="/edit" onClick={() => setOpen(false)} className="block text-sm text-slate-300 hover:text-white py-2">Edit QR</Link>
                    <Link
                        to="/create"
                        onClick={() => setOpen(false)}
                        className="block w-full text-center px-4 py-2 rounded-lg bg-gradient-to-r from-brand-500 to-accent-500 text-white text-sm font-semibold"
                    >
                        Create Free QR
                    </Link>
                    <button
                        onClick={() => { setOpen(false); handleLogout() }}
                        className="flex items-center gap-1.5 w-full px-3 py-2 rounded-lg glass border border-white/8 text-slate-400 hover:text-white text-sm font-medium transition-all"
                    >
                        <LogOut size={14} />
                        Sign Out
                    </button>
                </div>
            )}
        </nav>
    )
}
