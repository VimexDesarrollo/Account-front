'use client'

import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { ExchangeRate } from '../types'
import { exchangeRatesApi } from '@/lib/services'
import { COMPARE_COLORS } from './DateFilterPopover'

type Tab = 'banxico' | 'bbva'

type Props = {
  rates: ExchangeRate[]
  month: string
  tab: Tab
  compareDates?: string[]
}

function fmt(value: string | null): string {
  if (!value) return '—'
  return parseFloat(value).toFixed(4)
}

function isWeekend(dateStr: string): boolean {
  const d = new Date(dateStr + 'T12:00:00')
  return d.getDay() === 0 || d.getDay() === 6
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr + 'T12:00:00')
  return d.toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' })
}

export function ExchangeRateTable({ rates, month, tab, compareDates }: Props) {
  const letters = 'ABCDE'
  const isCompare = !!compareDates?.some(Boolean)

  return (
    <div className="border border-slate-700 rounded-xl overflow-hidden">
      {isCompare && (
        <div className="flex items-center gap-4 px-4 py-2 bg-slate-800/80 border-b border-slate-700 text-xs flex-wrap">
          {compareDates!.map((d, i) => d ? (
            <span key={i} className="flex items-center gap-1.5">
              <span className={`w-2.5 h-2.5 rounded-full ${COMPARE_COLORS[i].bg} inline-block`} />
              <span className="text-slate-400">Fecha {letters[i]}</span>
            </span>
          ) : null)}
        </div>
      )}
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-slate-800/60 text-slate-400 text-xs uppercase tracking-wide">
            <th className="px-4 py-3 text-left font-medium">Fecha</th>
            {tab === 'banxico' ? (
              <th className="px-4 py-3 text-right font-medium">Tasa Banxico (Fix)</th>
            ) : (
              <>
                <th className="px-4 py-3 text-left font-medium">Banco</th>
                <th className="px-4 py-3 text-right font-medium">Venta</th>
                <th className="px-4 py-3 text-right font-medium">Compra</th>
              </>
            )}
          </tr>
        </thead>
        <tbody>
          {rates.length === 0 && (
            <tr>
              <td colSpan={tab === 'banxico' ? 2 : 4} className="px-4 py-8 text-center text-slate-500 text-sm">
                No hay tipos de cambio para este mes.
              </td>
            </tr>
          )}
          {rates.map(rate => {
            const compareIndex = compareDates ? compareDates.indexOf(rate.date) : -1
            const compareLabel = compareIndex >= 0 ? (letters[compareIndex] as 'A' | 'B' | 'C' | 'D' | 'E') : null
            const compareColorIndex = compareIndex >= 0 ? compareIndex : null
            return (
              <RateRow key={rate.id} rate={rate} month={month} tab={tab} compareLabel={compareLabel} compareColorIndex={compareColorIndex} />
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

function RateRow({ rate, month, tab, compareLabel, compareColorIndex }: {
  rate: ExchangeRate; month: string; tab: Tab
  compareLabel?: string | null
  compareColorIndex?: number | null
}) {
  const queryClient = useQueryClient()
  const [editing, setEditing] = useState<'bank_name' | 'bank_sale' | 'bank_purchase' | null>(null)
  const [draft, setDraft] = useState('')

  const { mutate, isPending } = useMutation({
    mutationFn: (data: Record<string, string>) => exchangeRatesApi.update(rate.id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['exchange-rates', month] })
      setEditing(null)
    },
  })

  function startEdit(field: typeof editing, current: string | null) {
    setEditing(field)
    setDraft(current ?? '')
  }

  function commit(field: typeof editing) {
    if (!field) return
    if (draft === (rate[field] ?? '')) { setEditing(null); return }
    mutate({ [field]: draft })
  }

  const weekend = isWeekend(rate.date)
  const color = compareColorIndex != null ? COMPARE_COLORS[compareColorIndex] : null
  const rowClass = [
    'border-t border-slate-800 transition-colors',
    color ? color.row : 'hover:bg-slate-800/30',
    weekend && !color ? 'opacity-60' : '',
  ].join(' ')

  return (
    <tr className={rowClass}>
      <td className="px-4 py-2.5 whitespace-nowrap">
        <div className="flex items-center gap-2">
          {compareLabel && color && (
            <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0 ${color.bg} ${color.label}`}>
              {compareLabel}
            </span>
          )}
          <span className="text-slate-300">{formatDate(rate.date)}</span>
        </div>
      </td>

      {tab === 'banxico' ? (
        <td className="px-4 py-2.5 text-right font-mono text-slate-200">
          {rate.banxico_rate ? (
            fmt(rate.banxico_rate)
          ) : (
            <span className="text-slate-600" title={weekend ? 'Día no hábil' : undefined}>—</span>
          )}
        </td>
      ) : (
        <>
          <td className="px-4 py-2.5">
            <InlineText
              value={rate.bank_name}
              editing={editing === 'bank_name'}
              draft={draft}
              isPending={isPending && editing === 'bank_name'}
              onStart={() => startEdit('bank_name', rate.bank_name)}
              onDraftChange={setDraft}
              onCommit={() => commit('bank_name')}
              onCancel={() => setEditing(null)}
              placeholder="BBVA"
            />
          </td>
          <td className="px-4 py-2.5 text-right">
            <InlineNumber
              value={rate.bank_sale}
              editing={editing === 'bank_sale'}
              draft={draft}
              isPending={isPending && editing === 'bank_sale'}
              onStart={() => startEdit('bank_sale', rate.bank_sale)}
              onDraftChange={setDraft}
              onCommit={() => commit('bank_sale')}
              onCancel={() => setEditing(null)}
            />
          </td>
          <td className="px-4 py-2.5 text-right">
            <InlineNumber
              value={rate.bank_purchase}
              editing={editing === 'bank_purchase'}
              draft={draft}
              isPending={isPending && editing === 'bank_purchase'}
              onStart={() => startEdit('bank_purchase', rate.bank_purchase)}
              onDraftChange={setDraft}
              onCommit={() => commit('bank_purchase')}
              onCancel={() => setEditing(null)}
            />
          </td>
        </>
      )}
    </tr>
  )
}

type InlineTextProps = {
  value: string
  editing: boolean
  draft: string
  isPending: boolean
  placeholder?: string
  onStart: () => void
  onDraftChange: (v: string) => void
  onCommit: () => void
  onCancel: () => void
}

function InlineText({ value, editing, draft, isPending, placeholder, onStart, onDraftChange, onCommit, onCancel }: InlineTextProps) {
  if (editing) {
    return (
      <input
        autoFocus
        type="text"
        value={draft}
        placeholder={placeholder}
        onChange={e => onDraftChange(e.target.value)}
        onBlur={onCommit}
        onKeyDown={e => { if (e.key === 'Enter') onCommit(); if (e.key === 'Escape') onCancel() }}
        className="bg-slate-700 border border-primary-500 rounded px-2 py-0.5 text-sm text-white outline-none w-28"
        disabled={isPending}
      />
    )
  }
  return (
    <button
      onClick={onStart}
      className="text-left text-slate-300 hover:text-white hover:underline underline-offset-2 transition-colors min-w-[4rem]"
    >
      {value || <span className="text-slate-600">—</span>}
    </button>
  )
}

type InlineNumberProps = {
  value: string | null
  editing: boolean
  draft: string
  isPending: boolean
  onStart: () => void
  onDraftChange: (v: string) => void
  onCommit: () => void
  onCancel: () => void
}

function InlineNumber({ value, editing, draft, isPending, onStart, onDraftChange, onCommit, onCancel }: InlineNumberProps) {
  if (editing) {
    return (
      <input
        autoFocus
        type="number"
        step="0.0001"
        value={draft}
        onChange={e => onDraftChange(e.target.value)}
        onBlur={onCommit}
        onKeyDown={e => { if (e.key === 'Enter') onCommit(); if (e.key === 'Escape') onCancel() }}
        className="bg-slate-700 border border-primary-500 rounded px-2 py-0.5 text-sm font-mono text-white outline-none w-24 text-right"
        disabled={isPending}
      />
    )
  }
  return (
    <button
      onClick={onStart}
      className="font-mono text-slate-300 hover:text-white hover:underline underline-offset-2 transition-colors"
    >
      {value ? fmt(value) : <span className="text-slate-600">—</span>}
    </button>
  )
}
