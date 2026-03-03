import { useEffect, useState } from 'react'
import { CheckCircle, XCircle, AlertCircle, Info, X } from 'lucide-react'

export type ToastType = 'success' | 'error' | 'warning' | 'info'

export type Toast = {
    id: string
    type: ToastType
    title: string
    message?: string
}

type ToastProps = {
    toast: Toast
    onDismiss: (id: string) => void
}

const icons = {
    success: <CheckCircle size={18} className="text-emerald-400" />,
    error: <XCircle size={18} className="text-red-400" />,
    warning: <AlertCircle size={18} className="text-yellow-400" />,
    info: <Info size={18} className="text-blue-400" />,
}

const borders = {
    success: 'border-emerald-500/30',
    error: 'border-red-500/30',
    warning: 'border-yellow-500/30',
    info: 'border-blue-500/30',
}

function ToastItem({ toast, onDismiss }: ToastProps) {
    useEffect(() => {
        const t = setTimeout(() => onDismiss(toast.id), 5000)
        return () => clearTimeout(t)
    }, [toast.id, onDismiss])

    return (
        <div className={`toast flex items-start gap-3 glass-strong rounded-xl px-4 py-3 border ${borders[toast.type]} shadow-2xl min-w-[280px] max-w-sm`}>
            <div className="mt-0.5 shrink-0">{icons[toast.type]}</div>
            <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-white">{toast.title}</p>
                {toast.message && <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">{toast.message}</p>}
            </div>
            <button onClick={() => onDismiss(toast.id)} className="text-slate-500 hover:text-white transition-colors shrink-0">
                <X size={14} />
            </button>
        </div>
    )
}

type ToastContainerProps = {
    toasts: Toast[]
    onDismiss: (id: string) => void
}

export function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
    return (
        <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-3">
            {toasts.map((t) => (
                <ToastItem key={t.id} toast={t} onDismiss={onDismiss} />
            ))}
        </div>
    )
}

// ============================================================
// Hook
// ============================================================
export function useToast() {
    const [toasts, setToasts] = useState<Toast[]>([])

    function add(type: ToastType, title: string, message?: string): void {
        const id = crypto.randomUUID()
        setToasts((prev) => [...prev, { id, type, title, message }])
    }

    function dismiss(id: string): void {
        setToasts((prev) => prev.filter((t) => t.id !== id))
    }

    return {
        toasts,
        dismiss,
        success: (title: string, msg?: string) => add('success', title, msg),
        error: (title: string, msg?: string) => add('error', title, msg),
        warning: (title: string, msg?: string) => add('warning', title, msg),
        info: (title: string, msg?: string) => add('info', title, msg),
    }
}
