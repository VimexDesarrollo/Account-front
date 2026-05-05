'use client'

type Props = {
  title: string
  subtitle?: string
  changedFields: string[]
  labels: Record<string, string>
  original: Record<string, string>
  draft: Record<string, string>
  formatValue?: (field: string, value: string) => string
  isPending: boolean
  onConfirm: () => void
  onClose: () => void
}

export function ConfirmSaveModal({
  title, subtitle, changedFields, labels, original, draft,
  formatValue, isPending, onConfirm, onClose,
}: Props) {
  const fmt = (field: string, value: string) =>
    formatValue ? formatValue(field, value) : (value || '—')

  return (
    <div className="absolute inset-0 bg-slate-950/80 z-30 flex items-center justify-center p-6">
      <div className="bg-slate-900 border border-slate-700 rounded-xl shadow-2xl w-full max-w-sm">
        <div className="px-5 py-4 border-b border-slate-800">
          <p className="text-sm font-semibold text-slate-100">{title}</p>
          {subtitle && <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>}
        </div>

        <div className="px-5 py-4 space-y-3">
          {changedFields.map(field => (
            <div key={field} className="text-xs">
              <span className="text-slate-500 uppercase tracking-wider font-semibold">
                {labels[field] ?? field}
              </span>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-slate-500 line-through truncate max-w-[120px]">
                  {fmt(field, original[field])}
                </span>
                <span className="text-slate-600">→</span>
                <span className="text-slate-200 truncate max-w-[120px]">
                  {fmt(field, draft[field])}
                </span>
              </div>
            </div>
          ))}
        </div>

        <div className="px-5 py-4 border-t border-slate-800 flex justify-end gap-2">
          <button
            onClick={onClose}
            className="px-3 py-1.5 rounded-lg text-xs bg-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-700 border border-slate-700 transition-colors"
          >
            Volver
          </button>
          <button
            onClick={onConfirm}
            disabled={isPending}
            className="px-3 py-1.5 rounded-lg text-xs bg-primary-700 text-white hover:bg-primary-600 disabled:opacity-50 transition-colors"
          >
            {isPending ? 'Guardando…' : 'Confirmar'}
          </button>
        </div>
      </div>
    </div>
  )
}
