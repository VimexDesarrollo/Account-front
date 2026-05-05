'use client'

import { Archive, Check, Coins, FileText, Plus, PlusCircle, X } from 'lucide-react'

import { COMPANY_COLORS, STATUS_COLORS, STATUS_LABELS } from '../constants'
import type { StatementDetail as StatementDetailType } from '../types'
import { periodRangeLabel } from '../utils'
import { SectionCard } from './SectionCard'

type StatementDetailProps = {
  selectedStmt: StatementDetailType | null | undefined
  loadingDetail: boolean
  publishPending: boolean
  onPublishToggle: (id: number, status: string) => void
  onEditExchangeRate: () => void
  onAddSection: (id: number) => void
  onConfirmDeleteStatement: (id: number) => void
  onClose: () => void
  onOpenLineForm: (sectionId: number) => void
  onEditLine: (line: { id: number; date: string | null; payee: string; category: string; memo: string; income: string; expense: string }) => void
  onConfirmDeleteSection: (id: number) => void
  onConfirmDeleteLine: (id: number) => void
}

export function StatementDetail({
  selectedStmt,
  loadingDetail,
  publishPending,
  onPublishToggle,
  onEditExchangeRate,
  onAddSection,
  onConfirmDeleteStatement,
  onClose,
  onOpenLineForm,
  onEditLine,
  onConfirmDeleteSection,
  onConfirmDeleteLine,
}: StatementDetailProps) {
  if (loadingDetail || !selectedStmt) {
    return <div className="flex items-center justify-center flex-1 text-slate-500 text-sm">Cargando…</div>
  }

  return (
    <>
      <div className="flex-shrink-0 bg-slate-900 border-b border-slate-800 px-6 py-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className={`text-[10px] px-1.5 py-0.5 rounded border font-medium ${COMPANY_COLORS[selectedStmt.property_company] ?? ''}`}>
                {selectedStmt.property_company === 'vimex' ? 'Vimex' : 'Stella'}
              </span>
              <span className={`text-[10px] px-1.5 py-0.5 rounded border ${STATUS_COLORS[selectedStmt.status]}`}>
                {STATUS_LABELS[selectedStmt.status]}
              </span>
            </div>
            <h2 className="text-base font-semibold text-slate-100">{selectedStmt.property_name}</h2>
            {selectedStmt.owner_name && <p className="text-xs text-slate-400">{selectedStmt.owner_name}</p>}
            <p className="text-xs text-slate-500 mt-0.5">
              {selectedStmt.section_summaries.length > 0
                ? `${selectedStmt.section_summaries.length} bloque${selectedStmt.section_summaries.length !== 1 ? 's' : ''} contable${selectedStmt.section_summaries.length !== 1 ? 's' : ''}`
                : 'Sin bloques contables'}
            </p>
            {selectedStmt.section_summaries.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-2">
                {selectedStmt.section_summaries.map((section) => (
                  <span
                    key={section.id}
                    className="rounded-full border border-slate-700 bg-slate-800/70 px-2.5 py-1 text-[11px] text-slate-300"
                  >
                    {section.section_type === 'expenses' ? 'Gastos' : 'Rentas'} · {section.currency} · {periodRangeLabel(section.period_start, section.period_end)}
                  </span>
                ))}
              </div>
            )}
            <div className="mt-3">
              <button
                onClick={onEditExchangeRate}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/70 px-3 py-1.5 text-xs text-slate-200 transition-colors hover:border-primary-500/60 hover:bg-slate-800"
              >
                <Coins className="h-3.5 w-3.5 text-primary-300" />
                {selectedStmt.usd_exchange_rate
                  ? `USD/MXN ${Number(selectedStmt.usd_exchange_rate).toFixed(4)}`
                  : 'Setear precio del dolar'}
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            {selectedStmt.status === 'draft' ? (
              <button
                onClick={() => onPublishToggle(selectedStmt.id, 'published')}
                disabled={publishPending}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-medium transition-colors disabled:opacity-50"
              >
                <Check className="w-3.5 h-3.5" />
                Publicar
              </button>
            ) : (
              <button
                onClick={() => onPublishToggle(selectedStmt.id, 'draft')}
                disabled={publishPending}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-200 text-xs font-medium transition-colors disabled:opacity-50"
              >
                Borrador
              </button>
            )}
            <button
              onClick={() => onAddSection(selectedStmt.id)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary-700 hover:bg-primary-600 text-white text-xs font-medium transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              Sección
            </button>
            <button
              onClick={() => onConfirmDeleteStatement(selectedStmt.id)}
              className="w-7 h-7 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-900/20 flex items-center justify-center transition-colors"
              title="Enviar a papelera"
            >
              <Archive className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={onClose}
              className="w-7 h-7 rounded-lg text-slate-500 hover:text-slate-200 hover:bg-slate-800 flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-6">
        {selectedStmt.sections.length === 0 && (
          <div className="flex flex-col items-center justify-center h-40 text-slate-500 text-sm gap-2 border border-dashed border-slate-700 rounded-xl">
            <FileText className="w-6 h-6 opacity-40" />
            <span className="text-xs">Sin secciones. Agrega Gastos o Rentas.</span>
            <button
              onClick={() => onAddSection(selectedStmt.id)}
              className="mt-1 flex items-center gap-1 text-xs text-primary-400 hover:text-primary-300"
            >
              <PlusCircle className="w-3.5 h-3.5" /> Agregar sección
            </button>
          </div>
        )}

        {selectedStmt.sections.map((section) => (
          <SectionCard
            key={section.id}
            section={section}
            propertyCode={selectedStmt.property_code}
            onAddLine={() => onOpenLineForm(section.id)}
            onEditLine={onEditLine}
            onDeleteSection={() => onConfirmDeleteSection(section.id)}
            onDeleteLine={onConfirmDeleteLine}
          />
        ))}
      </div>
    </>
  )
}
