import { Link } from 'react-router-dom'
import { ArrowRight, Zap, RefreshCw, Shield, BarChart3, Globe, Layers } from 'lucide-react'

export default function HomePage() {
    return (
        <div className="min-h-screen">
            {/* ====================================================
          HERO SECTION
      ==================================================== */}
            <section className="relative min-h-screen grid-pattern flex items-center justify-center overflow-hidden pt-16">
                {/* Background orbs */}
                <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-brand-500/10 blur-[120px] pointer-events-none" />
                <div className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full bg-accent-500/10 blur-[100px] pointer-events-none" />

                <div className="relative z-10 text-center max-w-4xl mx-auto px-4 py-20">
                    {/* Badge */}
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass border border-brand-500/20 text-brand-300 text-xs font-semibold mb-6 animate-fade-in-up">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                        Dynamic QR Technology
                    </div>

                    {/* Heading */}
                    <h1
                        className="font-display font-extrabold text-5xl sm:text-6xl lg:text-7xl text-white leading-tight tracking-tight mb-6 animate-fade-in-up"
                        style={{ animationDelay: '0.1s', opacity: 0 }}
                    >
                        QR Codes That
                        <br />
                        <span className="gradient-text">Update Themselves</span>
                    </h1>

                    <p
                        className="text-slate-400 text-lg sm:text-xl max-w-2xl mx-auto mb-10 leading-relaxed animate-fade-in-up"
                        style={{ animationDelay: '0.2s', opacity: 0 }}
                    >
                        Generate dynamic QR codes that encode a redirect URL — change the destination
                        anytime without reprinting. Perfect for marketing, events, and businesses.
                    </p>

                    {/* CTAs */}
                    <div
                        className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-in-up"
                        style={{ animationDelay: '0.3s', opacity: 0 }}
                    >
                        <Link
                            to="/create"
                            className="btn-shimmer group flex items-center gap-2 px-8 py-4 rounded-2xl bg-gradient-to-r from-brand-500 to-accent-600 text-white font-bold text-base shadow-2xl hover:opacity-90 transition-all hover:scale-105"
                        >
                            Create Free QR Code
                            <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                        </Link>
                        <Link
                            to="/edit"
                            className="flex items-center gap-2 px-8 py-4 rounded-2xl glass border border-white/15 text-slate-300 font-semibold text-base hover:text-white hover:border-white/30 transition-all"
                        >
                            Edit Existing QR
                        </Link>
                    </div>

                    {/* Floating QR preview mockup */}
                    <div className="mt-16 flex justify-center animate-float">
                        <div className="relative">
                            {/* Outer ring */}
                            <div className="absolute -inset-6 ring-spin" />
                            <div className="w-40 h-40 rounded-2xl glass-strong border border-brand-500/30 flex items-center justify-center shadow-2xl animate-pulse-glow">
                                {/* Simple QR-like grid */}
                                <QRMockIcon />
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ====================================================
          HOW IT WORKS
      ==================================================== */}
            <section className="py-24 px-4">
                <div className="max-w-6xl mx-auto">
                    <div className="text-center mb-14">
                        <h2 className="font-display text-3xl sm:text-4xl font-bold text-white mb-3">
                            How It <span className="gradient-text">Works</span>
                        </h2>
                        <p className="text-slate-400 max-w-xl mx-auto">
                            Three simple steps to a QR code that never goes out of date
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {STEPS.map((step, i) => (
                            <div
                                key={step.title}
                                className="relative glass card-hover rounded-2xl p-6 border border-white/8"
                            >
                                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-500/20 to-accent-500/20 border border-brand-500/20 flex items-center justify-center mb-4">
                                    <step.icon size={18} className="text-brand-300" />
                                </div>
                                <div className="absolute top-4 right-4 text-5xl font-black text-white/5 font-display">
                                    {i + 1}
                                </div>
                                <h3 className="text-white font-bold text-lg mb-2">{step.title}</h3>
                                <p className="text-slate-400 text-sm leading-relaxed">{step.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ====================================================
          FEATURES
      ==================================================== */}
            <section className="py-24 px-4 bg-surface-800/30">
                <div className="max-w-6xl mx-auto">
                    <div className="text-center mb-14">
                        <h2 className="font-display text-3xl sm:text-4xl font-bold text-white mb-3">
                            Everything You <span className="gradient-text">Need</span>
                        </h2>
                        <p className="text-slate-400 max-w-xl mx-auto">
                            Enterprise-grade features without the complexity
                        </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                        {FEATURES.map((f) => (
                            <div key={f.title} className="glass card-hover rounded-2xl p-5 border border-white/8">
                                <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-brand-500/20 to-accent-500/20 flex items-center justify-center mb-3">
                                    <f.icon size={16} className="text-brand-300" />
                                </div>
                                <h3 className="text-white font-semibold text-sm mb-1.5">{f.title}</h3>
                                <p className="text-slate-400 text-xs leading-relaxed">{f.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ====================================================
          CTA BANNER
      ==================================================== */}
            <section className="py-24 px-4">
                <div className="max-w-3xl mx-auto text-center">
                    <div className="glass-strong rounded-3xl p-10 border border-brand-500/20 relative overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-br from-brand-500/5 to-accent-500/5 pointer-events-none" />
                        <Zap size={36} className="mx-auto text-brand-400 mb-4" />
                        <h2 className="font-display text-3xl font-bold text-white mb-3">
                            Ready to get started?
                        </h2>
                        <p className="text-slate-400 mb-8">
                            Create your first dynamic QR code in under 30 seconds. No account needed.
                        </p>
                        <Link
                            to="/create"
                            className="btn-shimmer inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-gradient-to-r from-brand-500 to-accent-600 text-white font-bold text-base shadow-2xl hover:scale-105 transition-all"
                        >
                            Create Free QR Code
                            <ArrowRight size={18} />
                        </Link>
                    </div>
                </div>
            </section>
        </div>
    )
}

// Decorative QR mockup
function QRMockIcon() {
    return (
        <svg width="80" height="80" viewBox="0 0 80 80" fill="none">
            {/* Top-left finder */}
            <rect x="4" y="4" width="28" height="28" rx="3" fill="rgba(79,94,255,0.6)" />
            <rect x="9" y="9" width="18" height="18" rx="1" fill="#0f1120" />
            <rect x="13" y="13" width="10" height="10" rx="1" fill="rgba(79,94,255,0.8)" />
            {/* Top-right finder */}
            <rect x="48" y="4" width="28" height="28" rx="3" fill="rgba(79,94,255,0.6)" />
            <rect x="53" y="9" width="18" height="18" rx="1" fill="#0f1120" />
            <rect x="57" y="13" width="10" height="10" rx="1" fill="rgba(79,94,255,0.8)" />
            {/* Bottom-left finder */}
            <rect x="4" y="48" width="28" height="28" rx="3" fill="rgba(79,94,255,0.6)" />
            <rect x="9" y="53" width="18" height="18" rx="1" fill="#0f1120" />
            <rect x="13" y="57" width="10" height="10" rx="1" fill="rgba(79,94,255,0.8)" />
            {/* Data dots */}
            {DATA_DOTS.map(([x, y], i) => (
                <rect key={i} x={x} y={y} width="5" height="5" rx="1" fill="rgba(167,139,250,0.7)" />
            ))}
        </svg>
    )
}

const DATA_DOTS: [number, number][] = [
    [48, 36], [55, 36], [62, 36], [69, 36],
    [48, 43], [62, 43],
    [48, 50], [55, 50], [69, 50],
    [4, 36], [11, 36], [18, 36], [25, 36],
    [4, 43], [18, 43],
    [36, 4], [36, 11], [36, 18], [36, 25],
    [36, 36], [36, 43], [36, 50], [36, 57], [36, 64], [36, 71],
]

const STEPS = [
    {
        icon: Globe,
        title: 'Enter Your URL',
        desc: 'Paste the destination website URL. Add optional customization like colors and logo.',
    },
    {
        icon: Zap,
        title: 'Generate QR',
        desc: 'We create a dynamic QR code pointing to our server. The destination can change anytime.',
    },
    {
        icon: RefreshCw,
        title: 'Update Anytime',
        desc: 'Use your secret edit token to change the destination URL. QR image stays the same.',
    },
]

const FEATURES = [
    { icon: RefreshCw, title: 'Dynamic Redirects', desc: 'Change your destination URL at any time without reprinting or regenerating the QR.' },
    { icon: Shield, title: 'Token Security', desc: 'Each QR has a cryptographically secure edit token. No authentication required.' },
    { icon: Palette2, title: 'Full Customization', desc: 'Custom colors, rounded dots, logo embedding, multiple color presets.' },
    { icon: BarChart3, title: 'Scan Analytics', desc: 'Track how many times your QR code has been scanned in real time.' },
    { icon: Layers, title: 'PNG & SVG Export', desc: 'Download your QR in high-resolution PNG or scalable SVG format.' },
    { icon: Globe, title: 'Expiry Dates', desc: 'Set optional expiry dates for time-limited campaigns and events.' },
]

// Inline icon since Lucide doesn't have a palette icon named Palette2
function Palette2({ size, className }: { size: number; className?: string }) {
    return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={className}>
            <circle cx="13.5" cy="6.5" r=".5" />
            <circle cx="17.5" cy="10.5" r=".5" />
            <circle cx="8.5" cy="7.5" r=".5" />
            <circle cx="6.5" cy="12.5" r=".5" />
            <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z" />
        </svg>
    )
}
