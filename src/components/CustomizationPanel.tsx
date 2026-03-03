import { useRef } from 'react'
import { Palette, Settings2, Upload, X } from 'lucide-react'

export type QRCustomization = {
    fgColor: string
    bgColor: string
    size: number
    rounded: boolean
    logoBase64: string | null
}

type CustomizationPanelProps = {
    value: QRCustomization
    onChange: (v: QRCustomization) => void
}

export default function CustomizationPanel({ value, onChange }: CustomizationPanelProps) {
    const fileRef = useRef<HTMLInputElement>(null)

    function set<K extends keyof QRCustomization>(key: K, val: QRCustomization[K]) {
        onChange({ ...value, [key]: val })
    }

    function handleLogoUpload(e: React.ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0]
        if (!file) return
        const reader = new FileReader()
        reader.onload = (ev) => {
            set('logoBase64', ev.target?.result as string)
        }
        reader.readAsDataURL(file)
    }

    return (
        <div className="space-y-5">
            {/* Section header */}
            <div className="flex items-center gap-2 text-slate-400">
                <Settings2 size={15} />
                <span className="text-xs font-semibold uppercase tracking-wider">Customization</span>
            </div>

            {/* Colors row */}
            <div className="grid grid-cols-2 gap-3">
                {/* Foreground */}
                <div>
                    <label className="block text-xs text-slate-400 mb-1.5 font-medium">QR Color</label>
                    <div className="flex items-center gap-2 glass rounded-xl px-3 py-2 border border-white/10">
                        <div className="relative w-7 h-7 rounded-md overflow-hidden shrink-0">
                            <input
                                type="color"
                                value={value.fgColor}
                                onChange={(e) => set('fgColor', e.target.value)}
                                className="absolute inset-0 w-full h-full cursor-pointer"
                            />
                        </div>
                        <span className="text-xs text-slate-300 font-mono">{value.fgColor}</span>
                    </div>
                </div>

                {/* Background */}
                <div>
                    <label className="block text-xs text-slate-400 mb-1.5 font-medium">Background</label>
                    <div className="flex items-center gap-2 glass rounded-xl px-3 py-2 border border-white/10">
                        <div
                            className="relative w-7 h-7 rounded-md overflow-hidden shrink-0"
                            style={{ border: '1px solid rgba(255,255,255,0.2)' }}
                        >
                            <input
                                type="color"
                                value={value.bgColor}
                                onChange={(e) => set('bgColor', e.target.value)}
                                className="absolute inset-0 w-full h-full cursor-pointer"
                            />
                        </div>
                        <span className="text-xs text-slate-300 font-mono">{value.bgColor}</span>
                    </div>
                </div>
            </div>

            {/* Size slider */}
            <div>
                <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs text-slate-400 font-medium">Preview Size</label>
                    <span className="text-xs text-brand-300 font-mono">{value.size}px</span>
                </div>
                <input
                    type="range"
                    min={150}
                    max={400}
                    step={10}
                    value={value.size}
                    onChange={(e) => set('size', Number(e.target.value))}
                    className="w-full"
                />
            </div>

            {/* Rounded toggle */}
            <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400 font-medium">Rounded dots</span>
                <button
                    onClick={() => set('rounded', !value.rounded)}
                    className={`relative w-11 h-6 rounded-full transition-colors ${value.rounded ? 'bg-brand-500' : 'bg-surface-400'}`}
                    role="switch"
                    aria-checked={value.rounded}
                >
                    <span
                        className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform ${value.rounded ? 'translate-x-6' : 'translate-x-1'}`}
                    />
                </button>
            </div>

            {/* Logo upload */}
            <div>
                <label className="block text-xs text-slate-400 mb-1.5 font-medium flex items-center gap-1.5">
                    <Upload size={12} />
                    Center Logo <span className="text-slate-600">(optional)</span>
                </label>
                <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleLogoUpload}
                />
                {value.logoBase64 ? (
                    <div className="flex items-center gap-2 glass rounded-xl px-3 py-2 border border-white/10">
                        <img src={value.logoBase64} alt="logo" className="w-8 h-8 rounded object-contain" />
                        <span className="flex-1 text-xs text-slate-300 truncate">Logo loaded</span>
                        <button
                            onClick={() => set('logoBase64', null)}
                            className="text-slate-500 hover:text-red-400 transition-colors"
                        >
                            <X size={14} />
                        </button>
                    </div>
                ) : (
                    <button
                        onClick={() => fileRef.current?.click()}
                        className="w-full flex items-center justify-center gap-2 px-3 py-3 rounded-xl border border-dashed border-white/15 hover:border-brand-500/40 text-slate-500 hover:text-slate-300 text-xs font-medium transition-all"
                    >
                        <Upload size={13} />
                        Upload PNG / SVG logo
                    </button>
                )}
            </div>

            {/* Preset palettes */}
            <div>
                <label className="block text-xs text-slate-400 mb-2 font-medium flex items-center gap-1.5">
                    <Palette size={12} />
                    Color Presets
                </label>
                <div className="flex flex-wrap gap-2">
                    {PRESETS.map((p) => (
                        <button
                            key={p.label}
                            title={p.label}
                            onClick={() => onChange({ ...value, fgColor: p.fg, bgColor: p.bg })}
                            className="w-7 h-7 rounded-lg border-2 border-white/10 hover:border-white/40 transition-all shadow-md hover:scale-110"
                            style={{ background: `linear-gradient(135deg, ${p.fg} 50%, ${p.bg} 50%)` }}
                        />
                    ))}
                </div>
            </div>
        </div>
    )
}

const PRESETS = [
    { label: 'Classic', fg: '#000000', bg: '#FFFFFF' },
    { label: 'Night Blue', fg: '#1e3a8a', bg: '#eff6ff' },
    { label: 'Purple', fg: '#7c3aed', bg: '#f5f3ff' },
    { label: 'Forest', fg: '#166534', bg: '#f0fdf4' },
    { label: 'Sunset', fg: '#9a3412', bg: '#fff7ed' },
    { label: 'Dark Mode', fg: '#a78bfa', bg: '#0f172a' },
    { label: 'Gold', fg: '#92400e', bg: '#fffbeb' },
    { label: 'Rose', fg: '#9f1239', bg: '#fff1f2' },
]
