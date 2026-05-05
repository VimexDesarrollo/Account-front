'use client'

import React from 'react'
import type { StatementSummary } from '@/app/estados/types'

function formatPeriod(start: string | null): string {
  if (!start) return 'Sin periodo'
  const d = new Date(start + 'T12:00:00')
  return d.toLocaleDateString('es-MX', { month: 'long', year: 'numeric' })
}

export type AddStatementSectionStepProps = {
  statement: StatementSummary
  selectedSectionId: number | null
  error: string | null
  onSelect: (sectionId: number) => void
  onBack: () => void
}

export function AddStatementSectionStep({
  statement,
  selectedSectionId,
  error,
  onSelect,
  onBack,
}: AddStatementSectionStepProps) {
  return (
    <>
      <div className="flex items-center gap-2 mb-4">
        <button
          onClick={onBack}
          className="text-xs text-primary-400 hover:text-primary-300 transition-colors"
        >
          ← Atrás
        </button>
        <span className="text-slate-600 text-xs">/</span>
        <span className="text-xs text-slate-300 font-medium">{statement.property_name}</span>
      </div>

      <p className="text-xs font-semibold text-slate-400 mb-3">Paso 3 — Elige la sección</p>
      <div className="space-y-1.5">
        {statement.section_summaries.map((sec) => {
          const label = sec.section_type === 'expenses' ? 'Gastos' : 'Rentas'
          const isSelected = selectedSectionId === sec.id
          return (
            <button
              key={sec.id}
              onClick={() => onSelect(sec.id)}
              className={[
                'w-full text-left rounded-xl border px-4 py-3 transition-colors flex items-center justify-between',
                isSelected
                  ? 'border-primary-600 bg-primary-900/30 text-primary-200'
                  : 'border-slate-700 bg-slate-800/50 hover:bg-slate-800 text-slate-200',
              ].join(' ')}
            >
              <span className="text-sm font-medium">{label} {sec.currency}</span>
              {sec.period_start && (
                <span className="text-xs text-slate-500">{formatPeriod(sec.period_start)}</span>
              )}
            </button>
          )
        })}
      </div>

      {error && (
        <p className="mt-3 text-xs text-red-400 bg-red-900/20 border border-red-800 rounded-lg px-3 py-2">
          {error}
        </p>
      )}
    </>
  )
}
