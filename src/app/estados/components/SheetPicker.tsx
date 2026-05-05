'use client'

import { useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Settings2, Search, X } from 'lucide-react'
import { spreadsheetsApi } from '@/lib/services'
import { SheetGrid } from './SheetGrid'
import { SheetTabs } from './SheetTabs'
import type { LineForm } from '../types'

export { mapRowToForm } from './sheetUtils'

// ─── Types ─────────────────────────────────────────────────────────────────────

export type SheetPickerProps = {
  fileId: string
  mapping: Record<string, string>
  categoryId?: number
  initialKeyword?: string
  keyword?: string
  canManage?: boolean
  onMapColumn?: (col: string, field: string | null) => void
  onSelectRow: (values: Partial<LineForm>) => void
  onSelectCell?: (field: keyof LineForm, value: string) => void
  activeSheet?: string | null
  onSheetChange?: (name: string) => void
  frozenRows?: number
  frozenColumns?: number
  onSetFreezeColumns?: (cols: number) => void
  onSetFreezeRows?: (rows: number) => void
  maxHeight?: string
}

// ─── SheetPicker ───────────────────────────────────────────────────────────────

export function SheetPicker({
  fileId,
  mapping,
  categoryId,
  initialKeyword = '',
  keyword: controlledKeyword,
  canManage,
  onMapColumn,
  onSelectRow,
  onSelectCell,
  activeSheet: controlledSheet,
  onSheetChange,
  frozenRows,
  frozenColumns,
  onSetFreezeColumns,
  onSetFreezeRows,
  maxHeight,
}: SheetPickerProps) {
  const [internalSheet, setInternalSheet] = useState<string | null>(null)
  const [keywordInput, setKeywordInput] = useState(initialKeyword)
  const [debouncedKeyword, setDebouncedKeyword] = useState(initialKeyword)

  // Sync controlled keyword prop
  useEffect(() => {
    if (controlledKeyword !== undefined) setKeywordInput(controlledKeyword)
  }, [controlledKeyword])

  // Debounce keyword → backend search (300ms)
  useEffect(() => {
    const id = setTimeout(() => setDebouncedKeyword(keywordInput), 300)
    return () => clearTimeout(id)
  }, [keywordInput])

  const isControlled = controlledSheet !== undefined
  function handleSheetChange(name: string) {
    if (isControlled) onSheetChange?.(name)
    else setInternalSheet(name)
  }

  // All rows (no filter) — cached 5 min
  const allRowsQuery = useQuery({
    queryKey: ['drive-rows-picker', fileId, categoryId],
    queryFn: () => spreadsheetsApi.rows(fileId, { category_id: categoryId }),
    staleTime: 5 * 60_000,
    retry: 3,
    retryDelay: (attempt) => Math.min(1000 * Math.pow(2, attempt), 10000),
  })

  // Keyword search — only fires when there's a query, cached 60s
  const searchQuery = useQuery({
    queryKey: ['drive-rows-search', fileId, debouncedKeyword, categoryId],
    queryFn: () => spreadsheetsApi.rows(fileId, { q: debouncedKeyword, category_id: categoryId }),
    enabled: debouncedKeyword.trim().length > 0,
    staleTime: 60_000,
    retry: 3,
    retryDelay: (attempt) => Math.min(1000 * Math.pow(2, attempt), 10000),
  })

  const hasKeyword = debouncedKeyword.trim().length > 0
  const data = hasKeyword ? searchQuery.data : allRowsQuery.data
  const isLoading = allRowsQuery.isLoading
  const isSearchLoading = hasKeyword ? searchQuery.isFetching : false

  // Compute early so the effect below can reference them (hooks must come before early returns)
  const sheets = data?.sheets ?? []
  const activeSheetName = isControlled
    ? (controlledSheet ?? sheets[0]?.name ?? null)
    : (internalSheet ?? sheets[0]?.name ?? null)

  // Auto-switch: if active sheet disappeared from results, jump to first available
  // Must be before any early return to satisfy Rules of Hooks
  useEffect(() => {
    if (!hasKeyword || !data) return
    const names = data.sheets.map(s => s.name)
    if (activeSheetName && names.includes(activeSheetName)) return
    if (names[0]) handleSheetChange(names[0])
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16 text-slate-400 text-sm">
        <span className="inline-block w-4 h-4 border-2 border-primary-500 border-t-transparent rounded-full animate-spin mr-2" />
        Cargando archivo…
      </div>
    )
  }

  if (allRowsQuery.isError || !data) {
    return (
      <p className="py-8 text-center text-sm text-red-400">
        No se pudo cargar el archivo de Drive.
      </p>
    )
  }

  const matchCounts = data.match_counts ?? {}
  const visibleSheets = sheets  // backend already filtered by keyword

  const currentSheet = sheets.find(s => s.name === activeSheetName) ?? sheets[0]
  const rows = currentSheet?.rows ?? []

  const maxCols = rows.reduce((m, r) => Math.max(m, r.length), 0)
  const colLetters = Array.from({ length: maxCols }, (_, i) => String.fromCharCode(65 + i))
  const hasMappings = Object.keys(mapping).length > 0

  return (
    <div className={maxHeight ? 'flex flex-col' : 'flex flex-col min-h-0 flex-1'}>
      {/* Banner: no column mapping configured */}
      {!hasMappings && (
        canManage && onMapColumn ? (
          <div className="mb-3 px-3 py-2.5 rounded-lg bg-primary-900/30 border border-primary-700/40 text-primary-200 text-xs flex items-start gap-2">
            <Settings2 className="w-3.5 h-3.5 mt-0.5 flex-shrink-0 text-primary-400" />
            <span>
              Las columnas aún no están configuradas.{' '}
              <strong className="text-primary-100">Haz clic en cualquier encabezado de columna (A, B, C…)</strong>
              {' '}para asignar qué campo representa cada una.
            </span>
          </div>
        ) : (
          <div className="mb-3 px-3 py-2 rounded-lg bg-amber-900/30 border border-amber-700/40 text-amber-300 text-xs">
            Las columnas de esta categoría no están configuradas. Pide a un administrador que las asigne.
          </div>
        )
      )}

    

      <SheetGrid
        rows={rows}
        colLetters={colLetters}
        mapping={mapping}
        hasMappings={hasMappings}
        canManage={canManage}
        onMapColumn={onMapColumn}
        hasKeyword={hasKeyword}
        onSelectRow={onSelectRow}
        onSelectCell={onSelectCell}
        frozenRows={frozenRows}
        frozenColumns={frozenColumns}
        onSetFreezeColumns={onSetFreezeColumns}
        onSetFreezeRows={onSetFreezeRows}
        maxHeight={maxHeight}
      />
        {/* Sheet tabs with inline lupa */}
      {sheets.length > 1 && visibleSheets.length > 0 && (
        <SheetTabs
          visibleSheets={visibleSheets}
          activeSheetName={activeSheetName}
          matchCounts={matchCounts}
          hasTerms={hasKeyword}
          isSearchLoading={isSearchLoading}
          onSheetChange={handleSheetChange}
        />
      )}
    </div>
  )
}
