'use client'

import { ChevronLeft, ChevronRight } from 'lucide-react'

const MONTHS_ES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
]

type Props = {
  month: string // YYYY-MM
  onChange: (month: string) => void
}

function addMonths(yyyymm: string, delta: number): string {
  const [y, m] = yyyymm.split('-').map(Number)
  const d = new Date(y, m - 1 + delta, 1)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

export function MonthNavigator({ month, onChange }: Props) {
  const [year, m] = month.split('-').map(Number)
  const label = `${MONTHS_ES[m - 1]} ${year}`

  return (
    <div className="flex items-center gap-2">
      <button
        onClick={() => onChange(addMonths(month, -1))}
        className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700 transition-colors"
        title="Mes anterior"
      >
        <ChevronLeft className="w-4 h-4" />
      </button>
      <span className="text-sm font-semibold text-slate-200 w-36 text-center">{label}</span>
      <button
        onClick={() => onChange(addMonths(month, 1))}
        className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700 transition-colors"
        title="Mes siguiente"
      >
        <ChevronRight className="w-4 h-4" />
      </button>
    </div>
  )
}
