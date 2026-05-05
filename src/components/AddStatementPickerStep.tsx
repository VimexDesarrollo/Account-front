'use client'

import React from 'react'
import { ChevronRight } from 'lucide-react'
import type { StatementSummary } from '@/app/estados/types'

function formatPeriod(start: string | null): string {
  if (!start) return 'Sin periodo'
  const d = new Date(start + 'T12:00:00')
  return d.toLocaleDateString('es-MX', { month: 'long', year: 'numeric' })
}

export type AddStatementPickerStepProps = {
  statements: StatementSummary[]
  isLoading: boolean
  onSelect: (stmt: StatementSummary) => void
  onBack: () => void
}

export function AddStatementPickerStep({
  statements,
  isLoading,
  onSelect,
  onBack,
}: AddStatementPickerStepProps) {
  return (
    <>
      <p className="text-xs font-semibold text-slate-400 mb-3">Paso 2 — Elige el estado de cuenta</p>
      {isLoading ? (
        <p className="text-sm text-slate-500">Cargando estados…</p>
      ) : statements.length === 0 ? (
        <p className="text-sm text-slate-500">No hay estados de cuenta en borrador.</p>
      ) : (
        <div className="space-y-1.5">
          {statements.map((stmt) => (
            <button
              key={stmt.id}
              onClick={() => onSelect(stmt)}
              className="w-full text-left rounded-xl border border-slate-700 bg-slate-800/50 hover:bg-slate-800 px-4 py-3 transition-colors flex items-center justify-between group"
            >
              <div>
                <p className="text-sm font-medium text-slate-100">{stmt.property_name}</p>
                <p className="text-xs text-slate-400">{formatPeriod(stmt.period_start)}</p>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-600 group-hover:text-slate-300 transition-colors" />
            </button>
          ))}
        </div>
      )}
      <button
        onClick={onBack}
        className="mt-4 text-xs text-primary-400 hover:text-primary-300 transition-colors"
      >
        ← Atrás
      </button>
    </>
  )
}
