'use client'

import React, { forwardRef } from 'react'
import { FIELD_LABELS } from '@/components/ColumnMappingDropdown'
import { ColumnHeaderMenu } from './ColumnHeaderMenu'

type SheetGridHeaderProps = {
  colLetters: string[]
  colThRefs: React.MutableRefObject<(HTMLTableCellElement | null)[]>
  rowNumThRef: React.RefObject<HTMLTableCellElement>
  frozenColumns: number
  colLefts: number[]
  mapping: Record<string, string>
  canManage?: boolean
  onMapColumn?: (col: string, field: string | null) => void
  activeFilters: Record<string, Set<string>>
  onSetFilter: (col: string, values: Set<string> | null) => void
  onSetFreezeColumns?: (cols: number) => void
  mappedCols: Set<string>
  hasMappings: boolean
  rows: string[][]
}

export const SheetGridHeader = forwardRef<HTMLTableSectionElement, SheetGridHeaderProps>(function SheetGridHeader({
  colLetters,
  colThRefs,
  rowNumThRef,
  frozenColumns,
  colLefts,
  mapping,
  canManage,
  onMapColumn,
  activeFilters,
  onSetFilter,
  onSetFreezeColumns,
  mappedCols,
  hasMappings,
  rows,
}: SheetGridHeaderProps, ref) {
  return (
    <thead ref={ref} id="table-head">
      <tr className="bg-slate-800" id="header-row">
        <th
          ref={rowNumThRef}
          className={[
            'sticky top-0 px-2 py-1.5 border border-slate-700 text-slate-500 font-normal w-8 bg-slate-800',
            frozenColumns > 0 ? 'z-30' : 'z-20',
          ].filter(Boolean).join(' ')}
          style={frozenColumns > 0 ? { left: 0 } : undefined}
          id="row-num-header"
        >
          #
        </th>
        {colLetters.map((col, colIdx) => {
          const frozen = colIdx < frozenColumns
          return (
            <th
              key={col}
              ref={el => { colThRefs.current[colIdx] = el }}
              className={[
                'sticky top-0 z-20 group/col px-2 py-1.5 border border-slate-700 font-semibold text-left min-w-[80px] bg-slate-800',
                mappedCols.has(col) ? 'text-primary-300' : 'text-slate-400',
                frozen && 'z-30 frozen-col-cell',
              ].filter(Boolean).join(' ')}
              style={frozen ? { left: colLefts[colIdx] ?? 0 } as React.CSSProperties : undefined}
              id={`col-header-${col}`}
            >
              <div className="flex items-center gap-1">
                <span>{col}</span>
                {activeFilters[col] && (
                  <span className="w-1.5 h-1.5 rounded-full bg-primary-400 flex-shrink-0" />
                )}
                <span className="opacity-0 group-hover/col:opacity-100 transition-opacity ml-auto">
                  <ColumnHeaderMenu
                    col={col}
                    colIdx={colIdx}
                    rows={rows}
                    current={mapping[col]}
                    canManage={canManage}
                    onMapColumn={onMapColumn}
                    activeFilter={activeFilters[col]}
                    onSetFilter={onSetFilter}
                    frozenColumns={frozenColumns}
                    onSetFreezeColumns={onSetFreezeColumns}
                  />
                </span>
              </div>
              {mapping[col] ? (
                <span className="block text-[9px] font-normal text-primary-400">
                  {FIELD_LABELS[mapping[col]] ?? mapping[col]}
                </span>
              ) : canManage && onMapColumn && !hasMappings ? (
                <span className="block text-[9px] font-normal text-slate-600">sin asignar</span>
              ) : null}
            </th>
          )
        })}
        <th className="sticky top-0 z-20 px-2 py-1.5 border border-slate-700 w-16 bg-slate-800" id="last-col-header" />
      </tr>
    </thead>
  )
})
