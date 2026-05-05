'use client'

import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Check, Search, Settings, X } from 'lucide-react'

export const FIELD_LABELS: Record<string, string> = {
  // Línea de captura
  date: 'Fecha',
  payee: 'Concepto',
  monto: 'Monto',
  income: 'Ingreso',
  expense: 'Gasto',
  memo: 'Notas',
  account: 'Cuenta',
  category: 'Categoría',
  notes: 'Anotaciones',
  balance: 'Saldo',
  // Propiedad
  property_code: 'Clave de propiedad',
  property_name: 'Nombre de propiedad',
  nom_code: 'Código NOM',
  city: 'Ciudad',
  zone: 'Zona',
  // Propietario
  owner_name: 'Nombre del propietario',
  owner_email: 'Email del propietario',
}

type FieldOption = { value: string; label: string }
type FieldSection = { section: string; options: FieldOption[] }

export const FIELD_OPTIONS: FieldSection[] = [
  {
    section: 'Línea de captura',
    options: [
      { value: 'date',     label: 'Fecha' },
      { value: 'payee',    label: 'Concepto' },
      { value: 'income',   label: 'Ingreso' },
      { value: 'expense',  label: 'Gasto' },
      { value: 'memo',     label: 'Notas' },
      { value: 'account',  label: 'Cuenta' },
      { value: 'category', label: 'Categoría' },
      { value: 'notes',    label: 'Anotaciones' },
      { value: 'balance',  label: 'Saldo' },
    ],
  },
  {
    section: 'Datos de la propiedad',
    options: [
      { value: 'property_code', label: 'Clave de propiedad' },
      { value: 'property_name', label: 'Nombre de propiedad' },
      { value: 'nom_code',      label: 'Código NOM' },
      { value: 'city',          label: 'Ciudad' },
      { value: 'zone',          label: 'Zona' },
    ],
  },
  {
    section: 'Datos del propietario',
    options: [
      { value: 'owner_name',  label: 'Nombre del propietario' },
      { value: 'owner_email', label: 'Email del propietario' },
    ],
  },
]

// Flat list used for keyboard navigation
const ALL_OPTIONS: FieldOption[] = FIELD_OPTIONS.flatMap(s => s.options)

interface ColumnMappingDropdownProps {
  col: string
  current?: string
  onSelect: (col: string, field: string | null) => void
}

export function ColumnMappingDropdown({ col, current, onSelect }: ColumnMappingDropdownProps) {
  const [open, setOpen]           = useState(false)
  const [search, setSearch]       = useState('')
  const [focusedIdx, setFocusedIdx] = useState(-1)
  const [menuStyle, setMenuStyle] = useState<React.CSSProperties>({ opacity: 0 })

  const btnRef    = useRef<HTMLButtonElement>(null)
  const menuRef   = useRef<HTMLDivElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)

  // ── filter ────────────────────────────────────────────────────────────
  const q = search.trim().toLowerCase()
  const filteredSections: FieldSection[] = FIELD_OPTIONS.map(sec => ({
    ...sec,
    options: sec.options.filter(o => !q || o.label.toLowerCase().includes(q) || o.value.toLowerCase().includes(q)),
  })).filter(sec => sec.options.length > 0)

  const flatFiltered: Array<FieldOption | null> = [
    null, // "Sin asignar" always first (null sentinel)
    ...filteredSections.flatMap(s => s.options),
  ].filter(o => o === null || !q || (o.label.toLowerCase().includes(q) || o.value.toLowerCase().includes(q)))

  // ── open / close ──────────────────────────────────────────────────────
  function handleToggle(e: React.MouseEvent) {
    e.stopPropagation()
    if (!open && btnRef.current) {
      const rect = btnRef.current.getBoundingClientRect()
      setMenuStyle({ position: 'fixed', top: rect.bottom + 4, left: rect.left, zIndex: 9999, opacity: 0 })
    }
    setSearch('')
    setFocusedIdx(-1)
    setOpen(v => !v)
  }

  function close() { setOpen(false); setSearch(''); setFocusedIdx(-1) }

  function handleSelect(value: string | null) {
    onSelect(col, value)
    close()
  }

  // ── position after render ────────────────────────────────────────────
  useLayoutEffect(() => {
    if (!open || !menuRef.current || !btnRef.current) return
    const menu = menuRef.current.getBoundingClientRect()
    const btn  = btnRef.current.getBoundingClientRect()
    const spaceBelow = window.innerHeight - btn.bottom - 4
    const top  = spaceBelow >= menu.height || spaceBelow >= btn.top
      ? btn.bottom + 4
      : btn.top - 4 - menu.height
    const left = Math.min(btn.left, window.innerWidth - menu.width - 8)
    setMenuStyle({ position: 'fixed', top, left, zIndex: 9999, opacity: 1 })
  }, [open])

  // ── auto-focus search ─────────────────────────────────────────────────
  useEffect(() => {
    if (open) setTimeout(() => searchRef.current?.focus(), 10)
  }, [open])

  // ── click-outside ─────────────────────────────────────────────────────
  useEffect(() => {
    if (!open) return
    function handler(e: MouseEvent) {
      if (!menuRef.current?.contains(e.target as Node) && !btnRef.current?.contains(e.target as Node))
        close()
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [open])

  // ── keyboard navigation ───────────────────────────────────────────────
  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Escape') { close(); return }
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setFocusedIdx(i => Math.min(i + 1, flatFiltered.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setFocusedIdx(i => Math.max(i - 1, 0))
    } else if (e.key === 'Enter' && focusedIdx >= 0) {
      e.preventDefault()
      const opt = flatFiltered[focusedIdx]
      handleSelect(opt === null ? null : opt.value)
    }
  }

  // Build section map for rendering with headers
  const sectionMap = new Map(filteredSections.map(s => [s.options[0]?.value, s.section]))

  return (
    <>
      <button
        ref={btnRef}
        type="button"
        onClick={handleToggle}
        className="p-0.5 rounded hover:bg-slate-700 text-slate-500 hover:text-primary-300 transition-colors"
        title={`Mapear columna ${col}`}
      >
        <Settings className="w-3 h-3" />
      </button>

      {open && createPortal(
        <div
          ref={menuRef}
          style={menuStyle}
          onClick={e => e.stopPropagation()}
          className="w-56 rounded-xl border border-slate-700 bg-slate-950 shadow-2xl overflow-hidden flex flex-col"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-3 py-2 border-b border-slate-800 flex-shrink-0">
            <span className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">
              Columna {col}
            </span>
            <button onClick={close} className="p-0.5 rounded hover:bg-slate-800 text-slate-600 hover:text-slate-400">
              <X className="w-3 h-3" />
            </button>
          </div>

          {/* Search input */}
          <div className="px-2 py-2 border-b border-slate-800 flex-shrink-0">
            <div className="relative">
              <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-500 pointer-events-none" />
              <input
                ref={searchRef}
                type="text"
                placeholder="Buscar campo…"
                value={search}
                onChange={e => { setSearch(e.target.value); setFocusedIdx(-1) }}
                onKeyDown={handleKeyDown}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg pl-6 pr-2 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-primary-600 focus:ring-1 focus:ring-primary-600/30"
                autoComplete="off"
              />
            </div>
          </div>

          {/* Options */}
          <div className="overflow-y-auto max-h-52 py-1 scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent">

            {/* Sin asignar */}
            {(!q || 'sin asignar'.includes(q)) && (() => {
              const idx = flatFiltered.indexOf(null)
              const isFocused = focusedIdx === idx
              return (
                <button
                  type="button"
                  onClick={() => handleSelect(null)}
                  onMouseEnter={() => setFocusedIdx(idx)}
                  className={[
                    'w-full text-left px-3 py-2 text-xs flex items-center justify-between gap-2 transition-colors',
                    isFocused ? 'bg-slate-700/60' : !current ? 'bg-slate-800/50' : 'hover:bg-slate-800/50',
                    !current ? 'text-slate-300' : 'text-slate-500',
                  ].join(' ')}
                >
                  <span>Sin asignar</span>
                  {!current && <Check className="w-3 h-3 shrink-0 text-slate-400" />}
                </button>
              )
            })()}

            {/* Sections */}
            {filteredSections.length === 0 && q && (
              <p className="px-3 py-4 text-xs text-slate-500 text-center">Sin resultados</p>
            )}

            {filteredSections.map((sec, si) => (
              <div key={si}>
                <p className="px-3 pt-2 pb-1 text-[9px] uppercase tracking-wider text-slate-600 font-semibold">
                  {sec.section}
                </p>
                {sec.options.map(opt => {
                  const idx = flatFiltered.findIndex(o => o !== null && (o as FieldOption).value === opt.value)
                  const isFocused = focusedIdx === idx
                  const isSelected = current === opt.value
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => handleSelect(opt.value)}
                      onMouseEnter={() => setFocusedIdx(idx)}
                      className={[
                        'w-full text-left px-3 py-2 text-xs flex items-center justify-between gap-2 transition-colors',
                        isSelected ? 'text-primary-300 bg-primary-900/20'
                          : isFocused ? 'bg-slate-800 text-slate-200'
                          : 'text-slate-300 hover:bg-slate-800/70',
                      ].join(' ')}
                    >
                      <span>{opt.label}</span>
                      {isSelected && <Check className="w-3 h-3 shrink-0 text-primary-400" />}
                    </button>
                  )
                })}
              </div>
            ))}
          </div>
        </div>,
        document.body,
      )}
    </>
  )
}
