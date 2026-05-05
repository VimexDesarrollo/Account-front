'use client'

import React, { useState } from 'react'
import { normalizeDate, normalizeDateRange } from '@/lib/dates'
import { mapRowToForm } from './sheetUtils'
import { RowHeaderMenu } from './RowHeaderMenu'
import type { LineForm } from '../types'

export type SheetGridBodyProps = {
  displayRows: string[][]
  colLetters: string[]
  mapping: Record<string, string>
  mappedCols: Set<string>
  frozenRows: number
  frozenColumns: number
  headerHeight: number
  colLefts: number[]
  hasKeyword: boolean
  hasActiveFilters: boolean
  canManage?: boolean
  onSelectRow: (values: Partial<LineForm>) => void
  onSelectCell?: (field: keyof LineForm, value: string) => void
  onSetFreezeRows?: (rows: number) => void
}

export function SheetGridBody({
  displayRows, colLetters, mapping, mappedCols,
  frozenRows, frozenColumns, headerHeight, colLefts,
  hasKeyword, hasActiveFilters,
  canManage, onSelectRow, onSelectCell, onSetFreezeRows,
}: SheetGridBodyProps) {
  const [hoveredRow, setHoveredRow] = useState<number | null>(null)
  const [hoveredCell, setHoveredCell] = useState<{ rowIdx: number; col: string } | null>(null)

  if (displayRows.length === 0) {
    return (
      <tbody>
        <tr>
          <td colSpan={colLetters.length + 2} className="px-3 py-8 text-center text-sm text-slate-400">
            {hasKeyword || hasActiveFilters ? 'Sin coincidencias' : 'Sin datos'}
          </td>
        </tr>
      </tbody>
    )
  }

  return (
    <tbody>
      {displayRows.map((row, rowIdx) => (
        <React.Fragment key={rowIdx}>
          <tr
            onMouseEnter={() => setHoveredRow(rowIdx)}
            onMouseLeave={() => { setHoveredRow(null); setHoveredCell(null) }}
            className={[
              'transition-colors',
              hoveredRow === rowIdx ? 'bg-slate-700/40' : 'bg-slate-900 even:bg-slate-800/30',
            ].join(' ')}
          >
            {/* Celda de número de fila */}
            <td
              className={[
                'px-2 py-1.5 border border-slate-800 text-slate-600 text-center text-[10px] relative group/rownum bg-slate-900',
                rowIdx < frozenRows && 'frozen-row-cell',
                frozenColumns > 0 && 'frozen-col-cell',
                frozenColumns > 0 && rowIdx < frozenRows ? 'z-20' : (frozenColumns > 0 || rowIdx < frozenRows ? 'z-10' : ''),
              ].filter(Boolean).join(' ')}
              style={{
                ...(rowIdx < frozenRows || frozenColumns > 0 ? { position: 'sticky' as const } : {}),
                ...(rowIdx < frozenRows && headerHeight > 0 ? { top: headerHeight } : {}),
                ...(frozenColumns > 0 ? { left: 0 } : {}),
              }}
            >
              <span>{rowIdx + 1}</span>
              {(canManage || frozenRows > 0) && (
                <RowHeaderMenu
                  rowIdx={rowIdx}
                  frozenRows={frozenRows}
                  canFreeze={canManage}
                  onSetFreezeRows={onSetFreezeRows}
                />
              )}
            </td>

            {/* Celdas de datos */}
            {colLetters.map((col, colIdx) => {
              const isMapped = mappedCols.has(col)
              const cellValue = row[colIdx] ?? ''
              const isCellHovered = hoveredCell?.rowIdx === rowIdx && hoveredCell?.col === col
              const isFrozenCol = colIdx < frozenColumns
              const isFrozenRow = rowIdx < frozenRows
              return (
                <td
                  key={col}
                  draggable={!!cellValue}
                  onDragStart={(e) => {
                    if (!cellValue) return
                    e.dataTransfer!.effectAllowed = 'copy'
                    e.dataTransfer!.setData('text/plain', cellValue)
                  }}
                  onMouseEnter={() => isMapped ? setHoveredCell({ rowIdx, col }) : undefined}
                  onMouseLeave={() => setHoveredCell(null)}
                  className={[
                    'relative px-2 py-1.5 border border-slate-800 max-w-[200px] select-none',
                    isMapped ? 'text-slate-100' : 'text-slate-400',
                    cellValue ? 'cursor-grab active:cursor-grabbing' : 'cursor-default',
                    (isFrozenCol || isFrozenRow) && 'bg-slate-900',
                    isFrozenRow && 'frozen-row-cell',
                    isFrozenCol && 'frozen-col-cell',
                    isFrozenCol && isFrozenRow ? 'z-20' : isFrozenCol || isFrozenRow ? 'z-10' : '',
                  ].filter(Boolean).join(' ')}
                  style={{
                    ...(isFrozenRow || isFrozenCol ? { position: 'sticky' as const } : {}),
                    ...(isFrozenRow && headerHeight > 0 ? { top: headerHeight } : {}),
                    ...(isFrozenCol ? { left: colLefts[colIdx] ?? 0 } : {}),
                  }}
                >
                  <span className={isCellHovered ? 'opacity-40' : ''}>{cellValue}</span>
                  {isMapped && isCellHovered && cellValue && (
                    <button
                      onClick={() => {
                        const field = mapping[col] as keyof LineForm
                        if (onSelectCell) {
                          const val = field === 'date'
                            ? (normalizeDateRange(cellValue)?.from ?? (normalizeDate(cellValue) || cellValue))
                            : cellValue
                          onSelectCell(field, val)
                        } else {
                          onSelectRow(mapRowToForm(row, { [col]: mapping[col] }))
                        }
                      }}
                      className="absolute inset-0 flex items-center justify-center bg-primary-900/80 text-primary-200 text-[10px] font-medium gap-1 transition-colors hover:bg-primary-800/90"
                    >
                      + Agregar dato
                    </button>
                  )}
                </td>
              )
            })}

            <td className="border border-slate-800" />
          </tr>
        </React.Fragment>
      ))}
    </tbody>
  )
}
