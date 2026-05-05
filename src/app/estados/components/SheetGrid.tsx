'use client'

import { useLayoutEffect, useRef, useState } from 'react'
import { applyColumnFilters } from './sheetUtils'
import { SheetGridHeader } from './SheetGridHeader'
import { SheetGridBody } from './SheetGridBody'
import type { LineForm } from '../types'

type SheetGridProps = {
  rows: string[][]
  colLetters: string[]
  mapping: Record<string, string>
  hasMappings: boolean
  canManage?: boolean
  onMapColumn?: (col: string, field: string | null) => void
  hasKeyword: boolean
  onSelectRow: (values: Partial<LineForm>) => void
  onSelectCell?: (field: keyof LineForm, value: string) => void
  frozenRows?: number
  frozenColumns?: number
  onSetFreezeColumns?: (cols: number) => void
  onSetFreezeRows?: (rows: number) => void
  maxHeight?: string
}

export function SheetGrid({
  rows, colLetters, mapping, hasMappings, canManage, onMapColumn,
  hasKeyword, onSelectRow, onSelectCell,
  frozenRows = 0, frozenColumns = 0, onSetFreezeColumns, onSetFreezeRows,
  maxHeight,
}: SheetGridProps) {
  const [activeFilters, setActiveFilters] = useState<Record<string, Set<string>>>({})
  const [colLefts, setColLefts] = useState<number[]>([])
  const [headerHeight, setHeaderHeight] = useState(0)

  const rowNumThRef = useRef<HTMLTableCellElement>(null)
  const colThRefs = useRef<(HTMLTableCellElement | null)[]>([])
  const theadRef = useRef<HTMLTableSectionElement>(null)

  const mappedCols = new Set(Object.keys(mapping))
  const displayRows = applyColumnFilters(rows, activeFilters)
  const hasActiveFilters = Object.keys(activeFilters).length > 0

  function handleSetFilter(col: string, values: Set<string> | null) {
    setActiveFilters(prev => {
      const next = { ...prev }
      if (values === null) delete next[col]
      else next[col] = values
      return next
    })
  }

  useLayoutEffect(() => {
    if (theadRef.current) setHeaderHeight(theadRef.current.offsetHeight)
  }, [])

  useLayoutEffect(() => {
    if (!frozenColumns) { setColLefts([]); return }
    const base = rowNumThRef.current?.offsetWidth ?? 36
    const lefts = colThRefs.current.map((_, i) =>
      base + colThRefs.current.slice(0, i).reduce((s, th) => s + (th?.offsetWidth ?? 80), 0)
    )
    setColLefts(lefts)
  }, [frozenColumns, colLetters.length])

  return (
    <div className={maxHeight ? 'border border-slate-700 flex flex-col' : 'flex-1 min-h-0 border border-slate-700 flex flex-col'} id="sheet-grid-wrapper">
      <div
        className={maxHeight ? 'overflow-auto' : 'overflow-auto flex-1 min-h-0'}
        style={maxHeight ? { maxHeight } : undefined}
        id="scroll-container"
      >
        <table className="min-w-max text-xs border-collapse" id="data-table">
          <SheetGridHeader
            ref={theadRef}
            colLetters={colLetters}
            colThRefs={colThRefs}
            rowNumThRef={rowNumThRef}
            frozenColumns={frozenColumns}
            colLefts={colLefts}
            mapping={mapping}
            canManage={canManage}
            onMapColumn={onMapColumn}
            activeFilters={activeFilters}
            onSetFilter={handleSetFilter}
            onSetFreezeColumns={onSetFreezeColumns}
            mappedCols={mappedCols}
            hasMappings={hasMappings}
            rows={rows}
          />
          <SheetGridBody
            displayRows={displayRows}
            colLetters={colLetters}
            mapping={mapping}
            mappedCols={mappedCols}
            frozenRows={frozenRows}
            frozenColumns={frozenColumns}
            headerHeight={headerHeight}
            colLefts={colLefts}
            hasKeyword={hasKeyword}
            hasActiveFilters={hasActiveFilters}
            canManage={canManage}
            onSelectRow={onSelectRow}
            onSelectCell={onSelectCell}
            onSetFreezeRows={onSetFreezeRows}
          />
        </table>
      </div>
    </div>
  )
}
