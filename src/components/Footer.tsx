import { Zap, Github, Twitter } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function Footer() {
    return (
        <footer className="border-t border-white/5 bg-surface-800/50 mt-24">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {/* Brand */}
                    <div>
                        <div className="flex items-center gap-2 mb-3">
                            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-brand-500 to-accent-500 flex items-center justify-center">
                                <Zap size={14} className="text-white" fill="white" />
                            </div>
                            <span className="font-display font-bold text-lg text-white">
                                QR<span className="gradient-text">Forge</span>
                            </span>
                        </div>
                        <p className="text-slate-400 text-sm leading-relaxed">
                            Dynamic QR codes that you can update anytime.
                            No reprinting, no hassle.
                        </p>
                    </div>

                    {/* Links */}
                    <div>
                        <h4 className="text-white font-semibold text-sm mb-3">Platform</h4>
                        <ul className="space-y-2">
                            <li><Link to="/create" className="text-slate-400 hover:text-white text-sm transition-colors">Create QR Code</Link></li>
                            <li><Link to="/edit" className="text-slate-400 hover:text-white text-sm transition-colors">Edit QR Code</Link></li>
                        </ul>
                    </div>

                    {/* Social */}
                    <div>
                        <h4 className="text-white font-semibold text-sm mb-3">Connect</h4>
                        <div className="flex gap-3">
                            <a href="#" className="w-9 h-9 rounded-lg glass flex items-center justify-center text-slate-400 hover:text-white hover:border-brand-500/50 transition-all">
                                <Github size={16} />
                            </a>
                            <a href="#" className="w-9 h-9 rounded-lg glass flex items-center justify-center text-slate-400 hover:text-white hover:border-brand-500/50 transition-all">
                                <Twitter size={16} />
                            </a>
                        </div>
                    </div>
                </div>

                <div className="border-t border-white/5 mt-8 pt-6 flex flex-col sm:flex-row items-center justify-between gap-2">
                    <p className="text-slate-500 text-xs">© 2026 QRForge. All rights reserved.</p>
                    <p className="text-slate-600 text-xs">Built with React · Supabase · Python</p>
                </div>
            </div>
        </footer>
    )
}
