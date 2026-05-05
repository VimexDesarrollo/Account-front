'use client'

import { useEffect, useRef, useState } from 'react'
import { Calendar, X, Plus, Trash2 } from 'lucide-react'

type FilterMode = 'specific' | 'range' | 'compare'

export type DateFilter =
  | { mode: 'specific'; date: string }
  | { mode: 'range'; from: string; to: string }
  | { mode: 'compare'; dates: string[] }
  | null

export const COMPARE_COLORS = [
  { bg: 'bg-sky-500',    row: 'bg-sky-900/20 hover:bg-sky-900/30',    label: 'text-white' },
  { bg: 'bg-amber-500',  row: 'bg-amber-900/20 hover:bg-amber-900/30', label: 'text-white' },
  { bg: 'bg-emerald-500',row: 'bg-emerald-900/20 hover:bg-emerald-900/30', label: 'text-white' },
  { bg: 'bg-violet-500', row: 'bg-violet-900/20 hover:bg-violet-900/30', label: 'text-white' },
  { bg: 'bg-rose-500',   row: 'bg-rose-900/20 hover:bg-rose-900/30',   label: 'text-white' },
]

type Props = {
  value: DateFilter
  onChange: (f: DateFilter) => void
}

function fmtDate(iso: string): string {
  if (!iso) return ''
  const [y, m, d] = iso.split('-')
  return `${d}/${m}/${y}`
}

function formatDisplay(f: DateFilter): string {
  if (!f) return 'Filtrar fecha'
  if (f.mode === 'specific') return f.date ? fmtDate(f.date) : 'Filtrar fecha'
  if (f.mode === 'range') {
    return `${f.from ? fmtDate(f.from) : '…'} → ${f.to ? fmtDate(f.to) : '…'}`
  }
  if (f.mode === 'compare') {
    const filled = f.dates.filter(Boolean)
    if (!filled.length) return 'Filtrar fecha'
    return filled.map(fmtDate).join(' vs ')
  }
  return 'Filtrar fecha'
}

function hasActiveFilter(f: DateFilter): boolean {
  if (!f) return false
  if (f.mode === 'specific') return !!f.date
  if (f.mode === 'range') return !!(f.from || f.to)
  if (f.mode === 'compare') return f.dates.some(Boolean)
  return false
}

export function DateFilterPopover({ value, onChange }: Props) {
  const [open, setOpen] = useState(false)
  const [mode, setMode] = useState<FilterMode>(value?.mode ?? 'specific')

  const [specificDate, setSpecificDate] = useState(value?.mode === 'specific' ? value.date : '')
  const [rangeFrom, setRangeFrom] = useState(value?.mode === 'range' ? value.from : '')
  const [rangeTo, setRangeTo] = useState(value?.mode === 'range' ? value.to : '')
  const [compareDates, setCompareDates] = useState<string[]>(
    value?.mode === 'compare' ? value.dates : ['', '']
  )

  const popoverRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const active = hasActiveFilter(value)

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (
        popoverRef.current && !popoverRef.current.contains(e.target as Node) &&
        triggerRef.current && !triggerRef.current.contains(e.target as Node)
      ) setOpen(false)
    }
    document.addEventListener('mousedown', onClickOutside)
    return () => document.removeEventListener('mousedown', onClickOutside)
  }, [])

  function switchMode(m: FilterMode) {
    setMode(m)
    setSpecificDate(''); setRangeFrom(''); setRangeTo('')
    setCompareDates(['', ''])
    onChange(null)
  }

  function clearAll() {
    setSpecificDate(''); setRangeFrom(''); setRangeTo('')
    setCompareDates(['', ''])
    onChange(null)
    setOpen(false)
  }

  function handleSpecific(val: string) {
    setSpecificDate(val)
    onChange(val ? { mode: 'specific', date: val } : null)
  }

  function handleRangeFrom(val: string) {
    setRangeFrom(val)
    onChange({ mode: 'range', from: val, to: rangeTo })
  }

  function handleRangeTo(val: string) {
    setRangeTo(val)
    onChange({ mode: 'range', from: rangeFrom, to: val })
  }

  function updateCompareDate(index: number, val: string) {
    const next = [...compareDates]
    next[index] = val
    setCompareDates(next)
    onChange({ mode: 'compare', dates: next })
  }

  function addCompareDate() {
    if (compareDates.length >= COMPARE_COLORS.length) return
    const next = [...compareDates, '']
    setCompareDates(next)
    onChange({ mode: 'compare', dates: next })
  }

  function removeCompareDate(index: number) {
    if (compareDates.length <= 2) return
    const next = compareDates.filter((_, i) => i !== index)
    setCompareDates(next)
    onChange({ mode: 'compare', dates: next })
  }

  const letters = 'ABCDE'

  return (
    <div className="relative">
      {/* Trigger */}
      <button
        ref={triggerRef}
        onClick={() => setOpen(o => !o)}
        className={[
          'flex items-center gap-2 px-3 py-1.5 rounded-lg border text-sm transition-colors',
          active
            ? 'bg-primary-900/40 border-primary-600 text-primary-300'
            : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-slate-200 hover:border-slate-600',
        ].join(' ')}
      >
        <Calendar className="w-3.5 h-3.5 flex-shrink-0" />
        <span className="whitespace-nowrap">{formatDisplay(value)}</span>
        {active && (
          <span
            role="button"
            onClick={e => { e.stopPropagation(); clearAll() }}
            className="ml-1 text-primary-400 hover:text-white transition-colors"
          >
            <X className="w-3 h-3" />
          </span>
        )}
      </button>

      {/* Popover */}
      {open && (
        <div
          ref={popoverRef}
          className="absolute right-0 top-full mt-2 z-50 bg-slate-800 border border-slate-700 rounded-xl shadow-2xl w-72"
        >
          {/* Mode tabs */}
          <div className="flex border-b border-slate-700">
            <ModeTab active={mode === 'specific'} onClick={() => switchMode('specific')}>Día</ModeTab>
            <ModeTab active={mode === 'range'} onClick={() => switchMode('range')}>Rango</ModeTab>
            <ModeTab active={mode === 'compare'} onClick={() => switchMode('compare')}>Comparar</ModeTab>
          </div>

          {/* Content */}
          <div className="p-4 flex flex-col gap-3">
            {mode === 'specific' && (
              <div>
                <label className="block text-xs text-slate-400 mb-1.5">Selecciona un día</label>
                <DateInput value={specificDate} onChange={handleSpecific} autoFocus />
              </div>
            )}

            {mode === 'range' && (
              <>
                <div>
                  <label className="block text-xs text-slate-400 mb-1.5">Desde</label>
                  <DateInput value={rangeFrom} onChange={handleRangeFrom} autoFocus />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1.5">Hasta</label>
                  <DateInput value={rangeTo} min={rangeFrom || undefined} onChange={handleRangeTo} />
                </div>
              </>
            )}

            {mode === 'compare' && (
              <>
                {compareDates.map((d, i) => {
                  const color = COMPARE_COLORS[i]
                  return (
                    <div key={i}>
                      <div className="flex items-center justify-between mb-1.5">
                        <div className="flex items-center gap-1.5">
                          <span className={`w-4 h-4 rounded-full ${color.bg} flex items-center justify-center text-[9px] font-bold text-white`}>
                            {letters[i]}
                          </span>
                          <label className="text-xs text-slate-400">Fecha {letters[i]}</label>
                        </div>
                        {compareDates.length > 2 && (
                          <button
                            onClick={() => removeCompareDate(i)}
                            className="text-slate-600 hover:text-red-400 transition-colors"
                            title="Eliminar"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                      <DateInput
                        value={d}
                        onChange={val => updateCompareDate(i, val)}
                        autoFocus={i === 0}
                      />
                    </div>
                  )
                })}

                {compareDates.length < COMPARE_COLORS.length && (
                  <button
                    onClick={addCompareDate}
                    className="flex items-center justify-center gap-1.5 w-full py-2 rounded-lg border border-dashed border-slate-600 text-xs text-slate-500 hover:text-slate-300 hover:border-slate-500 transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Agregar fecha
                  </button>
                )}
              </>
            )}
          </div>

          {active && (
            <div className="px-4 pb-3 flex justify-end border-t border-slate-700 pt-2">
              <button onClick={clearAll} className="text-xs text-slate-500 hover:text-slate-300 transition-colors">
                Limpiar filtro
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function ModeTab({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={[
        'flex-1 px-2 py-2.5 text-xs font-medium transition-colors first:rounded-tl-xl last:rounded-tr-xl',
        active
          ? 'text-primary-300 bg-slate-800 border-b-2 border-primary-400'
          : 'text-slate-500 hover:text-slate-300 bg-slate-800/60',
      ].join(' ')}
    >
      {children}
    </button>
  )
}

function DateInput({ value, onChange, min, autoFocus }: {
  value: string
  onChange: (v: string) => void
  min?: string
  autoFocus?: boolean
}) {
  return (
    <input
      type="date"
      value={value}
      min={min}
      autoFocus={autoFocus}
      onClick={e => (e.currentTarget as HTMLInputElement).showPicker?.()}
      onChange={e => onChange(e.target.value)}
      className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-sm text-slate-200 outline-none focus:border-primary-500 [color-scheme:dark] cursor-pointer"
    />
  )
}
