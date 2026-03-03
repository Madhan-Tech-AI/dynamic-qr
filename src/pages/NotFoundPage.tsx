import { Link } from 'react-router-dom'

export default function NotFoundPage() {
    return (
        <div className="min-h-screen flex items-center justify-center px-4">
            <div className="text-center max-w-md animate-fade-in-up">
                {/* Giant 404 */}
                <div className="relative mb-8">
                    <p className="font-display text-[10rem] font-black leading-none text-white/5 select-none">
                        404
                    </p>
                    <div className="absolute inset-0 flex items-center justify-center">
                        <div className="text-6xl animate-float">🧩</div>
                    </div>
                </div>

                <h1 className="font-display text-3xl font-bold text-white mb-3">Page Not Found</h1>
                <p className="text-slate-400 text-sm leading-relaxed mb-8">
                    The page you're looking for doesn't exist or has been moved.
                    If you're looking for a QR redirect, check your short URL.
                </p>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                    <Link
                        to="/"
                        className="btn-shimmer px-6 py-3 rounded-xl bg-gradient-to-r from-brand-500 to-accent-500 text-white font-semibold text-sm hover:opacity-90 transition-all"
                    >
                        Go Home
                    </Link>
                    <Link
                        to="/create"
                        className="px-6 py-3 rounded-xl glass border border-white/10 text-slate-300 font-semibold text-sm hover:text-white transition-all"
                    >
                        Create QR Code
                    </Link>
                </div>
            </div>
        </div>
    )
}
