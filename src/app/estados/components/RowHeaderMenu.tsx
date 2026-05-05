'use client'

import React, { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Pin } from 'lucide-react'

export type RowHeaderMenuProps = {
  rowIdx: number
  frozenRows?: number
  canFreeze?: boolean
  onSetFreezeRows?: (rows: number) => void
}

export function RowHeaderMenu({ rowIdx, frozenRows = 0, canFreeze, onSetFreezeRows }: RowHeaderMenuProps) {
  const [open, setOpen] = useState(false)
  const [menuStyle, setMenuStyle] = useState<React.CSSProperties>({})
  const btnRef = useRef<HTMLDivElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)

  function handleToggle(e: React.MouseEvent) {
    e.stopPropagation()
    if (!open && btnRef.current) {
      const rect = btnRef.current.getBoundingClientRect()
      const menuHeight = 120
      const spaceBelow = window.innerHeight - rect.bottom
      const showAbove = spaceBelow < menuHeight && rect.top > menuHeight

      setMenuStyle(
        showAbove
          ? { position: 'fixed', bottom: window.innerHeight - rect.top + 4, left: rect.left, zIndex: 9999 }
          : { position: 'fixed', top: rect.bottom + 4, left: rect.left, zIndex: 9999 },
      )
    }
    setOpen(v => !v)
  }

  useEffect(() => {
    if (!open) return
    function handleClick(e: MouseEvent) {
      if (
        !menuRef.current?.contains(e.target as Node) &&
        !btnRef.current?.contains(e.target as Node)
      ) setOpen(false)
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [open])

  return (
    <>
      <div
        ref={btnRef}
        onClick={handleToggle}
        className="flex items-center justify-center opacity-0 group-hover/rownum:opacity-100 transition-opacity cursor-pointer text-slate-600 hover:text-slate-300"
        title="Opciones de fila"
      >
        <Pin className="w-3 h-3" />
      </div>

      {open && createPortal(
        <div
          ref={menuRef}
          style={menuStyle}
          onClick={e => e.stopPropagation()}
          className="w-48 rounded-xl border border-slate-700 bg-slate-950 shadow-2xl py-1 overflow-hidden"
        >
          {(canFreeze || frozenRows > 0) && (
            <button
              type="button"
              onClick={() => {
                const newVal = frozenRows === rowIdx + 1 ? 0 : rowIdx + 1
                onSetFreezeRows?.(newVal)
                setOpen(false)
              }}
              className="w-full text-left px-3 py-2.5 text-xs flex items-center gap-2.5 text-slate-300 hover:bg-slate-800/70 transition-colors"
            >
              <Pin className="w-3.5 h-3.5 text-slate-500 shrink-0" />
              <span className="flex-1">
                {frozenRows === rowIdx + 1 ? 'Descongelar filas' : 'Congelar hasta aquí'}
              </span>
              {frozenRows > 0 && frozenRows !== rowIdx + 1 && (
                <span className="text-[10px] text-amber-400">
                  {rowIdx + 1 < frozenRows ? '↓' : '↑'}
                </span>
              )}
              {frozenRows === rowIdx + 1 && (
                <span className="w-1.5 h-1.5 rounded-full bg-primary-400 shrink-0" />
              )}
            </button>
          )}
        </div>,
        document.body,
      )}
    </>
  )
}
