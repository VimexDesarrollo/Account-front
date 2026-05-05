'use client'

import { Pencil, PlusCircle, Trash2, TrendingDown, TrendingUp, X } from 'lucide-react'

import { SECTION_COLORS, SECTION_LABELS } from '../constants'
import type { StatementSection } from '../types'
import { fmtCurrency, fmtDate, periodRangeLabel } from '../utils'

type SectionCardProps = {
  section: StatementSection
  propertyCode: string
  onAddLine: () => void
  onEditLine: (line: StatementSection['lines'][number]) => void
  onDeleteSection: () => void
  onDeleteLine: (id: number) => void
}

export function SectionCard({
  section,
  propertyCode,
  onAddLine,
  onEditLine,
  onDeleteSection,
  onDeleteLine,
}: SectionCardProps) {
  const totalIncome = section.lines.reduce((sum, line) => sum + parseFloat(line.income), 0)
  const totalExpense = section.lines.reduce((sum, line) => sum + parseFloat(line.expense), 0)
  const isExpenses = section.section_type === 'expenses'

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2.5 bg-slate-800/50 border-b border-slate-800">
        <div className="flex items-center gap-2">
          {isExpenses ? (
            <TrendingDown className="w-4 h-4 text-red-400" />
          ) : (
            <TrendingUp className="w-4 h-4 text-emerald-400" />
          )}
          <span className={`text-sm font-semibold ${SECTION_COLORS[section.section_type]}`}>
            {SECTION_LABELS[section.section_type]}
          </span>
          <span className="text-xs text-slate-500 font-mono">{section.currency}</span>
          <span className="text-[11px] text-slate-500">{periodRangeLabel(section.period_start, section.period_end)}</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={onAddLine}
            className="flex items-center gap-1 text-xs text-primary-400 hover:text-primary-300 px-2 py-1 rounded hover:bg-slate-700 transition-colors"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            Línea
          </button>
          <button
            onClick={onDeleteSection}
            className="w-6 h-6 rounded text-slate-600 hover:text-red-400 hover:bg-red-900/20 flex items-center justify-center transition-colors"
            title="Eliminar sección"
          >
            <Trash2 className="w-3 h-3" />
          </button>
        </div>
      </div>

      {section.lines.length === 0 ? (
        <div className="flex items-center justify-center h-12 text-slate-600 text-xs">
          Sin movimientos — <button onClick={onAddLine} className="ml-1 text-primary-400 hover:text-primary-300">agregar línea</button>
        </div>
      ) : (() => {
        const opening = parseFloat(section.opening_balance) || 0
        let runningBalance = opening

        return (
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-slate-700 bg-slate-800/60">
                  <th className="text-left px-3 py-2 text-slate-400 font-semibold uppercase tracking-wide w-24">Account</th>
                  <th className="text-left px-3 py-2 text-slate-400 font-semibold uppercase tracking-wide w-24">Date</th>
                  <th className="text-left px-3 py-2 text-slate-400 font-semibold uppercase tracking-wide">Payee</th>
                  <th className="text-left px-3 py-2 text-slate-400 font-semibold uppercase tracking-wide hidden md:table-cell">Category</th>
                  <th className="text-left px-3 py-2 text-slate-400 font-semibold uppercase tracking-wide hidden lg:table-cell">Memo/Notes</th>
                  <th className="text-right px-3 py-2 text-slate-400 font-semibold uppercase tracking-wide w-28">Income</th>
                  <th className="text-right px-3 py-2 text-slate-400 font-semibold uppercase tracking-wide w-28">Expense</th>
                  <th className="text-right px-3 py-2 text-slate-400 font-semibold uppercase tracking-wide w-32">Balance</th>
                  <th className="w-8" />
                </tr>
              </thead>
              <tbody>
                {/* Starting Balance row */}
                <tr className="border-b border-slate-800 bg-slate-900/60">
                  <td colSpan={7} className="px-3 py-1.5 text-slate-400 font-semibold text-[11px]">
                    Starting Balance ({fmtDate(section.period_start)})
                  </td>
                  <td className="px-3 py-1.5 text-right font-semibold font-mono text-slate-200">
                    {fmtCurrency(opening, section.currency)}
                  </td>
                  <td />
                </tr>

                {/* Transaction rows */}
                {section.lines.map((line) => {
                  const inc = parseFloat(line.income) || 0
                  const exp = parseFloat(line.expense) || 0
                  runningBalance = runningBalance + inc - exp
                  return (
                    <tr key={line.id} className="border-b border-slate-800/40 hover:bg-slate-800/30 group">
                      <td className="px-3 py-2 text-slate-400 font-mono tabular-nums">{propertyCode}</td>
                      <td className="px-3 py-2 text-slate-400 tabular-nums">{fmtDate(line.date)}</td>
                      <td className="px-3 py-2 text-slate-200">{line.payee || <span className="text-slate-600">—</span>}</td>
                      <td className="px-3 py-2 text-slate-400 hidden md:table-cell">{line.category || <span className="text-slate-600">—</span>}</td>
                      <td className="px-3 py-2 text-slate-500 hidden lg:table-cell max-w-[180px] truncate" title={line.memo}>{line.memo || <span className="text-slate-700">—</span>}</td>
                      <td className="px-3 py-2 text-right tabular-nums">
                        {inc > 0 ? <span className="text-emerald-400">{fmtCurrency(inc, section.currency)}</span> : <span className="text-slate-700">—</span>}
                      </td>
                      <td className="px-3 py-2 text-right tabular-nums">
                        {exp > 0 ? <span className="text-red-400">-{fmtCurrency(exp, section.currency)}</span> : <span className="text-slate-700">—</span>}
                      </td>
                      <td className="px-3 py-2 text-right tabular-nums font-mono text-slate-300">
                        {fmtCurrency(runningBalance, section.currency)}
                      </td>
                      <td className="px-2 py-2">
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all">
                          <button
                            onClick={() => onEditLine(line)}
                            className="w-5 h-5 rounded text-slate-600 hover:text-primary-400 hover:bg-primary-900/20 flex items-center justify-center"
                            title="Editar"
                          >
                            <Pencil className="w-3 h-3" />
                          </button>
                          <button
                            onClick={() => onDeleteLine(line.id)}
                            className="w-5 h-5 rounded text-slate-600 hover:text-red-400 hover:bg-red-900/20 flex items-center justify-center"
                            title="Eliminar"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}

                {/* Total Movement row */}
                <tr className="border-b border-slate-700 bg-slate-900/40">
                  <td colSpan={5} className="px-3 py-1.5 text-slate-400 font-semibold text-[11px]">
                    Total Movement {periodRangeLabel(section.period_start, section.period_end)}
                  </td>
                  <td className="px-3 py-1.5 text-right font-semibold font-mono text-emerald-400">
                    {totalIncome > 0 ? fmtCurrency(totalIncome, section.currency) : '—'}
                  </td>
                  <td className="px-3 py-1.5 text-right font-semibold font-mono text-red-400">
                    {totalExpense > 0 ? `-${fmtCurrency(totalExpense, section.currency)}` : '—'}
                  </td>
                  <td className="px-3 py-1.5 text-right font-semibold font-mono text-slate-400">
                    {fmtCurrency(totalIncome - totalExpense, section.currency)}
                  </td>
                  <td />
                </tr>

                {/* Ending Balance row */}
                <tr className="bg-slate-900/60">
                  <td colSpan={7} className="px-3 py-1.5 text-slate-300 font-semibold text-[11px]">
                    Ending Balance ({fmtDate(section.period_end)})
                  </td>
                  <td className="px-3 py-1.5 text-right font-bold font-mono text-slate-100">
                    {fmtCurrency(section.closing_balance, section.currency)}
                  </td>
                  <td />
                </tr>
              </tbody>
            </table>
          </div>
        )
      })()}
    </div>
  )
}
