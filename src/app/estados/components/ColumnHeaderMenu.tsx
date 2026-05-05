'use client'

import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ArrowLeft, Check, ChevronDown, Filter, Pin, Tag, X } from 'lucide-react'
import { FIELD_LABELS, FIELD_OPTIONS } from '@/components/ColumnMappingDropdown'

export type ColumnHeaderMenuProps = {
  col: string
  colIdx: number
  rows: string[][]
  current?: string
  canManage?: boolean
  onMapColumn?: (col: string, field: string | null) => void
  activeFilter?: Set<string>
  onSetFilter: (col: string, values: Set<string> | null) => void
  frozenColumns?: number
  onSetFreezeColumns?: (cols: number) => void
}

export function ColumnHeaderMenu({
  col, colIdx, rows, current, canManage, onMapColumn, activeFilter, onSetFilter,
  frozenColumns = 0, onSetFreezeColumns,
}: ColumnHeaderMenuProps) {
  const [open, setOpen] = useState(false)
  const [view, setView] = useState<'menu' | 'mapping' | 'filter'>('menu')
  const [filterSearch, setFilterSearch] = useState('')
  const [checked, setChecked] = useState<Set<string>>(new Set())
  const [menuStyle, setMenuStyle] = useState<React.CSSProperties>({ opacity: 0 })

  const btnRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)

  const uniqueValues = Array.from(
    new Set(rows.map(r => r[colIdx] ?? '').filter(Boolean)),
  ).sort()

  function close() {
    setOpen(false)
    setView('menu')
    setFilterSearch('')
  }

  function handleToggle(e: React.MouseEvent) {
    e.stopPropagation()
    if (!open && btnRef.current) {
      const rect = btnRef.current.getBoundingClientRect()
      setMenuStyle({ position: 'fixed', top: rect.bottom + 4, left: rect.left, zIndex: 9999, opacity: 0 })
    }
    setView('menu')
    setFilterSearch('')
    setOpen(v => !v)
  }

  function openFilter() {
    setChecked(activeFilter ? new Set(activeFilter) : new Set(uniqueValues))
    setFilterSearch('')
    setView('filter')
  }

  function applyFilter() {
    onSetFilter(col, checked.size === uniqueValues.length ? null : new Set(checked))
    close()
  }

  useLayoutEffect(() => {
    if (!open || !menuRef.current || !btnRef.current) return
    const menu = menuRef.current.getBoundingClientRect()
    const btn = btnRef.current.getBoundingClientRect()
    const spaceBelow = window.innerHeight - btn.bottom - 4
    const top = spaceBelow >= menu.height || spaceBelow >= btn.top
      ? btn.bottom + 4
      : btn.top - 4 - menu.height
    const left = Math.min(btn.left, window.innerWidth - menu.width - 8)
    setMenuStyle({ position: 'fixed', top, left, zIndex: 9999, opacity: 1 })
  }, [open, view])

  useEffect(() => {
    if (!open) return
    function handler(e: MouseEvent) {
      if (!menuRef.current?.contains(e.target as Node) && !btnRef.current?.contains(e.target as Node))
        close()
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [open])

  useEffect(() => {
    if (!open) return
    function handler(e: KeyboardEvent) {
      if (e.key === 'Escape') close()
    }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [open])

  const filteredValues = filterSearch.trim()
    ? uniqueValues.filter(v => v.toLowerCase().includes(filterSearch.toLowerCase()))
    : uniqueValues

  return (
    <>
      <button
        ref={btnRef}
        type="button"
        onClick={handleToggle}
        className="p-0.5 rounded hover:bg-slate-700 text-slate-500 hover:text-primary-300 transition-colors"
        title={`Opciones de columna ${col}`}
        aria-label={`Opciones de columna ${col}`}
      >
        <ChevronDown className="w-3 h-3" />
      </button>

      {open && createPortal(
        <div
          ref={menuRef}
          style={menuStyle}
          onClick={e => e.stopPropagation()}
          className="w-56 rounded-xl border border-slate-700 bg-slate-950 shadow-2xl overflow-hidden flex flex-col"
        >
          {/* Header */}
          <div className="flex items-center gap-1 px-3 py-2 border-b border-slate-800 flex-shrink-0">
            {view !== 'menu' && (
              <button
                onClick={() => setView('menu')}
                className="p-0.5 rounded hover:bg-slate-800 text-slate-600 hover:text-slate-400"
                aria-label="Volver"
              >
                <ArrowLeft className="w-3 h-3" />
              </button>
            )}
            <span className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold flex-1">
              {view === 'menu' && `Columna ${col}`}
              {view === 'mapping' && `Mapear columna ${col}`}
              {view === 'filter' && `Filtrar columna ${col}`}
            </span>
            <button onClick={close} className="p-0.5 rounded hover:bg-slate-800 text-slate-600 hover:text-slate-400">
              <X className="w-3 h-3" />
            </button>
          </div>

          {/* Menu view */}
          {view === 'menu' && (
            <div className="py-1">
              {canManage && onMapColumn && (
                <button
                  type="button"
                  onClick={() => setView('mapping')}
                  className="w-full text-left px-3 py-2.5 text-xs flex items-center gap-2.5 text-slate-300 hover:bg-slate-800/70 transition-colors"
                >
                  <Tag className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                  <span className="flex-1">Mapear columna</span>
                  {current && (
                    <span className="text-[10px] text-primary-400">{FIELD_LABELS[current] ?? current}</span>
                  )}
                </button>
              )}
              <button
                type="button"
                onClick={openFilter}
                className="w-full text-left px-3 py-2.5 text-xs flex items-center gap-2.5 text-slate-300 hover:bg-slate-800/70 transition-colors"
              >
                <Filter className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                <span className="flex-1">Filtrar valores</span>
                {activeFilter && (
                  <span className="w-1.5 h-1.5 rounded-full bg-primary-400 shrink-0" />
                )}
              </button>
              {(canManage || frozenColumns > 0) && onSetFreezeColumns && (
                <button
                  type="button"
                  onClick={() => {
                    const newVal = frozenColumns === colIdx + 1 ? 0 : colIdx + 1
                    onSetFreezeColumns(newVal)
                    close()
                  }}
                  className="w-full text-left px-3 py-2.5 text-xs flex items-center gap-2.5 text-slate-300 hover:bg-slate-800/70 transition-colors"
                >
                  <Pin className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                  <span className="flex-1">
                    {frozenColumns === colIdx + 1 ? 'Descongelar columnas' : 'Congelar hasta aquí'}
                  </span>
                  {frozenColumns > 0 && frozenColumns !== colIdx + 1 && (
                    <span className="text-[10px] text-amber-400">
                      {colIdx + 1 < frozenColumns ? '→' : '←'}
                    </span>
                  )}
                  {frozenColumns === colIdx + 1 && (
                    <span className="w-1.5 h-1.5 rounded-full bg-primary-400 shrink-0" />
                  )}
                </button>
              )}
            </div>
          )}

          {/* Mapping view */}
          {view === 'mapping' && (
            <div className="overflow-y-auto max-h-64 py-1 scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent">
              <button
                type="button"
                onClick={() => { onMapColumn?.(col, null); close() }}
                className={[
                  'w-full text-left px-3 py-2 text-xs flex items-center justify-between gap-2 transition-colors',
                  !current ? 'text-slate-300 bg-slate-800/50' : 'text-slate-500 hover:bg-slate-800/50',
                ].join(' ')}
              >
                <span>Sin asignar</span>
                {!current && <Check className="w-3 h-3 shrink-0 text-slate-400" />}
              </button>
              {FIELD_OPTIONS.map(sec => (
                <div key={sec.section}>
                  <p className="px-3 pt-2 pb-1 text-[9px] uppercase tracking-wider text-slate-600 font-semibold">
                    {sec.section}
                  </p>
                  {sec.options.map(opt => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => { onMapColumn?.(col, opt.value); close() }}
                      className={[
                        'w-full text-left px-3 py-2 text-xs flex items-center justify-between gap-2 transition-colors',
                        current === opt.value
                          ? 'text-primary-300 bg-primary-900/20'
                          : 'text-slate-300 hover:bg-slate-800/70',
                      ].join(' ')}
                    >
                      <span>{opt.label}</span>
                      {current === opt.value && <Check className="w-3 h-3 shrink-0 text-primary-400" />}
                    </button>
                  ))}
                </div>
              ))}
            </div>
          )}

          {/* Filter view */}
          {view === 'filter' && (
            <>
              <div className="px-2 py-2 border-b border-slate-800 flex-shrink-0">
                <input
                  type="text"
                  placeholder="Buscar valores…"
                  value={filterSearch}
                  onChange={e => setFilterSearch(e.target.value)}
                  autoFocus
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-2 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-primary-600"
                />
              </div>

              {activeFilter && (
                <div className="px-3 py-1.5 border-b border-slate-800 flex-shrink-0 flex items-center justify-between">
                  <span className="text-[10px] text-primary-300">Filtro activo</span>
                  <button
                    type="button"
                    onClick={() => { onSetFilter(col, null); close() }}
                    className="text-[10px] text-slate-400 hover:text-red-400 transition-colors"
                  >
                    Quitar filtro
                  </button>
                </div>
              )}

              <div className="overflow-y-auto max-h-48 py-1 scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent">
                {filteredValues.length === 0 ? (
                  <p className="px-3 py-4 text-xs text-slate-500 text-center">Sin valores</p>
                ) : (
                  filteredValues.map(val => (
                    <label
                      key={val}
                      className="flex items-center gap-2 px-3 py-1.5 text-xs text-slate-300 hover:bg-slate-800/70 cursor-pointer transition-colors"
                    >
                      <input
                        type="checkbox"
                        checked={checked.has(val)}
                        onChange={e => {
                          const v = val
                          setChecked(prev => {
                            const next = new Set(prev)
                            if (e.target.checked) next.add(v)
                            else next.delete(v)
                            return next
                          })
                        }}
                        className="accent-primary-500 shrink-0"
                      />
                      <span className="truncate">{val}</span>
                    </label>
                  ))
                )}
              </div>

              <div className="px-2 py-2 border-t border-slate-800 flex-shrink-0 flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setChecked(new Set(uniqueValues))}
                  className="flex-1 py-1 rounded-lg text-[10px] text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
                >
                  Seleccionar todo
                </button>
                <button
                  type="button"
                  onClick={() => setChecked(new Set())}
                  className="flex-1 py-1 rounded-lg text-[10px] text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
                >
                  Limpiar
                </button>
                <button
                  type="button"
                  onClick={applyFilter}
                  className="flex-1 py-1 rounded-lg bg-primary-700 hover:bg-primary-600 text-primary-100 text-[10px] font-medium transition-colors"
                >
                  Aplicar
                </button>
              </div>
            </>
          )}
        </div>,
        document.body,
      )}
    </>
  )
}
