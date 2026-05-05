'use client'

import { ArrowLeft, ChevronRight, FileText, Plus, RefreshCw, RotateCcw, Trash2, X } from 'lucide-react'

import { COMPANY_COLORS, STATUS_COLORS, STATUS_LABELS } from '../constants'
import type { StatementSummary } from '../types'
import { periodRangeLabel } from '../utils'

type StatementsSidebarProps = {
  filtered: StatementSummary[]
  isLoading: boolean
  selectedId: number | null
  search: string
  statusFilter: string
  propertiesLoading: boolean
  trashMode: boolean
  trashStatements: StatementSummary[]
  trashLoading: boolean
  onRefresh: () => void
  onOpenCreate: () => void
  onSearchChange: (value: string) => void
  onStatusFilterChange: (value: string) => void
  onSelectStatement: (id: number) => void
  onToggleTrash: () => void
  onRestore: (id: number) => void
  onPermanentDelete: (id: number) => void
}

export function StatementsSidebar({
  filtered,
  isLoading,
  selectedId,
  search,
  statusFilter,
  propertiesLoading,
  trashMode,
  trashStatements,
  trashLoading,
  onRefresh,
  onOpenCreate,
  onSearchChange,
  onStatusFilterChange,
  onSelectStatement,
  onToggleTrash,
  onRestore,
  onPermanentDelete,
}: StatementsSidebarProps) {
  const displayList = trashMode ? trashStatements : filtered
  const isListLoading = trashMode ? trashLoading : isLoading

  return (
    <div
      className={[
        'flex flex-col bg-slate-900 border-r border-slate-800 transition-all duration-200',
        selectedId ? 'w-72 flex-shrink-0' : 'flex-1',
      ].join(' ')}
    >
      <div className="flex-shrink-0 bg-slate-900 border-b border-slate-800 px-4 py-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-primary-700/30 flex items-center justify-center">
              {trashMode
                ? <Trash2 className="w-4 h-4 text-slate-400" />
                : <FileText className="w-4 h-4 text-primary-400" />
              }
            </div>
            <div>
              <h1 className="text-sm font-semibold text-slate-100">
                {trashMode ? 'Papelera' : 'Estados de cuenta'}
              </h1>
              <p className="text-xs text-slate-400">
                {displayList.length} resultado{displayList.length !== 1 ? 's' : ''}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={onRefresh}
              className="w-7 h-7 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 flex items-center justify-center transition-colors"
              title="Actualizar"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={onToggleTrash}
              className={[
                'flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors',
                trashMode
                  ? 'bg-slate-700 text-slate-200'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800',
              ].join(' ')}
              title={trashMode ? 'Volver al listado' : 'Ver papelera'}
            >
              {trashMode
                ? <><ArrowLeft className="w-3.5 h-3.5" />Volver al listado</>
                : <><Trash2 className="w-3.5 h-3.5" />Papelera</>
              }
            </button>
            {!trashMode && (
              <button
                onClick={onOpenCreate}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-primary-700 hover:bg-primary-600 text-white text-xs font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={propertiesLoading}
              >
                <Plus className="w-3.5 h-3.5" />
                {propertiesLoading ? 'Cargando…' : 'Nuevo'}
              </button>
            )}
          </div>
        </div>

        {!trashMode && (
          <div className="flex gap-2">
            <input
              className="flex-1 bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-primary-600 focus:ring-1 focus:ring-primary-600/30"
              placeholder="Buscar propiedad o propietario…"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
            />
            <select
              className="bg-slate-800 border border-slate-700 rounded-lg px-2 py-1.5 text-xs text-slate-300 focus:outline-none focus:border-primary-600"
              value={statusFilter}
              onChange={(e) => onStatusFilterChange(e.target.value)}
            >
              <option value="">Todos</option>
              <option value="draft">Borrador</option>
              <option value="published">Publicado</option>
            </select>
          </div>
        )}

        {trashMode && (
          <p className="text-[10px] text-slate-500">
            Los estados en la papelera no se muestran en la lista principal. Puedes restaurarlos o eliminarlos definitivamente.
          </p>
        )}
      </div>

      <div className="flex-1 overflow-y-auto">
        {isListLoading ? (
          <div className="flex items-center justify-center h-24 text-slate-500 text-sm">Cargando…</div>
        ) : displayList.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-32 text-slate-500 text-xs gap-1">
            {trashMode
              ? <><Trash2 className="w-6 h-6 opacity-40" /><span>La papelera está vacía</span></>
              : <><FileText className="w-6 h-6 opacity-40" /><span>Sin estados de cuenta</span></>
            }
          </div>
        ) : trashMode ? (
          <ul className="divide-y divide-slate-800">
            {displayList.map((statement) => (
              <li key={statement.id} className="px-4 py-3 flex items-start gap-2">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 mb-0.5">
                    <span className={`text-[10px] px-1.5 py-0.5 rounded border font-medium ${COMPANY_COLORS[statement.property_company] ?? ''}`}>
                      {statement.property_company === 'vimex' ? 'Vimex' : 'Stella'}
                    </span>
                  </div>
                  <p className="text-xs font-medium text-slate-300 truncate">{statement.property_name}</p>
                  {statement.owner_name && (
                    <p className="text-[10px] text-slate-500 truncate">{statement.owner_name}</p>
                  )}
                  <p className="text-[10px] text-slate-600 mt-0.5">
                    {periodRangeLabel(statement.period_start, statement.period_end)}
                  </p>
                </div>
                <div className="flex flex-col gap-1 flex-shrink-0">
                  <button
                    onClick={() => onRestore(statement.id)}
                    className="flex items-center gap-1 px-2 py-1 rounded text-[10px] font-medium text-emerald-400 hover:bg-emerald-900/30 transition-colors"
                    title="Restaurar"
                  >
                    <RotateCcw className="w-3 h-3" />
                    Restaurar
                  </button>
                  <button
                    onClick={() => onPermanentDelete(statement.id)}
                    className="flex items-center gap-1 px-2 py-1 rounded text-[10px] font-medium text-red-400 hover:bg-red-900/30 transition-colors"
                    title="Eliminar definitivamente"
                  >
                    <X className="w-3 h-3" />
                    Eliminar
                  </button>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <ul className="divide-y divide-slate-800">
            {filtered.map((statement) => (
              <li
                key={statement.id}
                onClick={() => onSelectStatement(statement.id)}
                className={[
                  'px-4 py-3 cursor-pointer transition-colors flex items-start justify-between gap-2 group',
                  statement.id === selectedId
                    ? 'bg-primary-900/30 border-l-2 border-primary-500'
                    : 'hover:bg-slate-800/50 border-l-2 border-transparent',
                ].join(' ')}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 mb-0.5">
                    <span className={`text-[10px] px-1.5 py-0.5 rounded border font-medium ${COMPANY_COLORS[statement.property_company] ?? ''}`}>
                      {statement.property_company === 'vimex' ? 'Vimex' : 'Stella'}
                    </span>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded border ${STATUS_COLORS[statement.status]}`}>
                      {STATUS_LABELS[statement.status]}
                    </span>
                  </div>
                  <p className="text-xs font-medium text-slate-200 truncate">{statement.property_name}</p>
                  {statement.owner_name && (
                    <p className="text-[10px] text-slate-400 truncate">{statement.owner_name}</p>
                  )}
                  <p className="text-[10px] text-slate-500 mt-0.5">
                    {statement.section_summaries.length > 0
                      ? `${statement.section_summaries.length} bloque${statement.section_summaries.length !== 1 ? 's' : ''}`
                      : 'Sin bloques'}
                  </p>
                  {statement.section_summaries.slice(0, 2).map((section) => (
                    <p key={section.id} className="text-[10px] text-slate-600 truncate">
                      {section.section_type === 'expenses' ? 'Gastos' : 'Rentas'} · {section.currency} · {periodRangeLabel(section.period_start, section.period_end)}
                    </p>
                  ))}
                </div>
                <ChevronRight
                  className={[
                    'w-3.5 h-3.5 flex-shrink-0 mt-0.5 transition-colors',
                    statement.id === selectedId ? 'text-primary-400' : 'text-slate-600 group-hover:text-slate-400',
                  ].join(' ')}
                />
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
