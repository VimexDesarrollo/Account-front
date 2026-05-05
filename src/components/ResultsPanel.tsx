'use client'

import React, { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Search, SearchXIcon, X, ArrowRightLeft, Plus } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { ColumnMappingDropdown, FIELD_LABELS } from './ColumnMappingDropdown'
import apiClient from '@/lib/api'
import type { ExpenseCategory, FileCrossReference } from '@/app/estados/types'

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function colLetter(n: number): string {
  let letter = ''
  while (n > 0) { n--; letter = String.fromCharCode(65 + (n % 26)) + letter; n = Math.floor(n / 26) }
  return letter
}

function colLetterToIndex(letter: string): number {
  return letter.toUpperCase().charCodeAt(0) - 65
}

function normalizeForCompare(val: string): string {
  return val.replace(/\s+\d{2}:\d{2}:\d{2}$/, '').trim().toLowerCase()
}

function extractMappedValues(
  row: string[],
  colLetters: string[],
  mapping: Record<string, string>,
): Record<string, string> {
  const result: Record<string, string> = {}
  colLetters.forEach((col, idx) => {
    const field = mapping[col]
    if (field) result[field] = row[idx] ?? ''
  })
  return result
}

// ---------------------------------------------------------------------------
// CellContextMenu — portal-rendered right-click menu (Excel style)
// ---------------------------------------------------------------------------

interface ContextMenuState {
  x: number
  y: number
  cellValue: string
  row: string[]
  colLetters: string[]
}

interface CellContextMenuProps {
  menu: ContextMenuState
  columnMapping?: Record<string, string>
  crossRefs?: FileCrossReference[]
  hasPins?: boolean
  onClose: () => void
  onSearchValue: (value: string) => void
  onAddRowToStatement: (mappedValues: Record<string, string>) => void
  onCotejar: (ref: FileCrossReference, row: string[], colLetters: string[]) => void
}

function CellContextMenu({
  menu,
  columnMapping,
  crossRefs = [],
  hasPins,
  onClose,
  onSearchValue,
  onAddRowToStatement,
  onCotejar,
}: CellContextMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleDown(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) onClose()
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('mousedown', handleDown)
    document.addEventListener('keydown', handleKey)
    return () => {
      document.removeEventListener('mousedown', handleDown)
      document.removeEventListener('keydown', handleKey)
    }
  }, [onClose])

  // Adjust position so menu doesn't overflow viewport
  const [pos, setPos] = useState({ x: menu.x, y: menu.y })
  useEffect(() => {
    if (!menuRef.current) return
    const { width, height } = menuRef.current.getBoundingClientRect()
    setPos({
      x: menu.x + width > window.innerWidth ? menu.x - width : menu.x,
      y: menu.y + height > window.innerHeight ? menu.y - height : menu.y,
    })
  }, [menu.x, menu.y])

  const hasMappedCols = !!columnMapping && Object.keys(columnMapping).length > 0
  const truncatedValue = menu.cellValue.length > 24
    ? menu.cellValue.slice(0, 24) + '…'
    : menu.cellValue

  return createPortal(
    <div
      ref={menuRef}
      style={{ position: 'fixed', top: pos.y, left: pos.x, zIndex: 9999 }}
      className="min-w-[220px] bg-slate-800 border border-slate-700 rounded-xl shadow-2xl py-1 overflow-hidden select-none"
      onContextMenu={e => e.preventDefault()}
    >
      {/* Buscar */}
      <button
        onClick={() => {
          if (!hasPins) return
          onSearchValue(menu.cellValue)
          onClose()
        }}
        disabled={!hasPins}
        title={!hasPins ? 'Pinnea archivos para buscar en varios a la vez' : undefined}
        className={[
          'w-full text-left px-3 py-2 text-xs flex items-center gap-2 transition-colors',
          hasPins
            ? 'text-slate-200 hover:bg-slate-700 cursor-pointer'
            : 'text-slate-500 cursor-not-allowed',
        ].join(' ')}
      >
        <Search className="w-3.5 h-3.5 flex-shrink-0" />
        <span>
          Buscar <span className="font-semibold text-primary-300">&quot;{truncatedValue}&quot;</span> en otros archivos
        </span>
      </button>

      {/* Agregar a estado */}
      {hasMappedCols && (
        <>
          <div className="border-t border-slate-700 my-1" />
          <button
            onClick={() => {
              onAddRowToStatement(extractMappedValues(menu.row, menu.colLetters, columnMapping!))
              onClose()
            }}
            className="w-full text-left px-3 py-2 text-xs flex items-center gap-2 text-slate-200 hover:bg-slate-700 transition-colors"
          >
            <span className="text-base leading-none">+</span>
            <span>Agregar fila a estado de cuenta</span>
          </button>
        </>
      )}

      {/* Cotejar */}
      {crossRefs.length > 0 && (
        <>
          <div className="border-t border-slate-700 my-1" />
          <p className="px-3 py-1 text-[10px] font-semibold text-slate-500 uppercase tracking-wide">Cotejar en</p>
          {crossRefs.map(ref => (
            <button
              key={ref.id}
              onClick={() => {
                onCotejar(ref, menu.row, menu.colLetters)
                onClose()
              }}
              className="w-full text-left px-3 py-2 text-xs flex items-center gap-2 text-slate-200 hover:bg-slate-700 transition-colors"
            >
              <ArrowRightLeft className="w-3 h-3 flex-shrink-0 text-primary-400" />
              <span className="font-medium">{ref.target_file_name || `Archivo #${ref.target_file}`}</span>
              {ref.join_fields.length > 0 && (
                <span className="text-slate-500 ml-auto text-[10px]">{ref.join_fields.join(', ')}</span>
              )}
            </button>
          ))}
        </>
      )}
    </div>,
    document.body,
  )
}

// ---------------------------------------------------------------------------
// SpreadsheetGrid
// ---------------------------------------------------------------------------

interface RawSheet {
  name: string
  gid?: number
  rows: string[][]
}

interface SpreadsheetGridProps {
  sheets: RawSheet[]
  columnMapping?: Record<string, string>
  onMapColumn?: (col: string, field: string | null) => void
  canManage?: boolean
  onSelectRow?: (row: string[], colLetters: string[]) => void
  crossRefs?: FileCrossReference[]
  onCotejarRow?: (ref: FileCrossReference, row: string[], colLetters: string[]) => void
  onSearchValue?: (value: string) => void
  onAddRowToStatement?: (mappedValues: Record<string, string>) => void
  hasPins?: boolean
  keywordFilter?: string
}

function SpreadsheetGrid({
  sheets,
  columnMapping,
  onMapColumn,
  canManage,
  onSelectRow,
  crossRefs,
  onCotejarRow,
  onSearchValue,
  onAddRowToStatement,
  hasPins,
  keywordFilter,
}: SpreadsheetGridProps) {
  const [activeSheet, setActiveSheet] = useState(sheets[0]?.name ?? '')
  const [contextMenu, setContextMenu] = useState<ContextMenuState | null>(null)

  useEffect(() => {
    setActiveSheet(sheets[0]?.name ?? '')
  }, [sheets])

  const current = sheets.find(s => s.name === activeSheet) ?? sheets[0]
  const kw = keywordFilter?.trim().toLowerCase() ?? ''
  const allRows = (current?.rows ?? []).filter(r => r.some(c => c !== ''))
  const rows = kw
    ? allRows.filter(r => r.some(cell => cell.toLowerCase().includes(kw)))
    : allRows
  const colCount = Math.max(...rows.map(r => r.length), 1)
  const cols = Array.from({ length: colCount }, (_, i) => colLetter(i + 1))

  const handleCellRightClick = useCallback(
    (e: React.MouseEvent, row: string[], colIdx: number) => {
      e.preventDefault()
      const cellValue = row[colIdx] ?? ''
      setContextMenu({ x: e.clientX, y: e.clientY, cellValue, row, colLetters: cols })
    },
    [cols],
  )

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-auto scrollbar-thin">
        <table className="text-xs border-collapse w-max min-w-full">
          <thead className="sticky top-0 z-10">
            <tr>
              <th className="bg-slate-900 border-b border-r border-slate-800 px-2 py-1.5 text-slate-600 text-center min-w-[2.5rem] select-none" />
              {cols.map(c => (
                <th
                  key={c}
                  className="group/col bg-slate-900 border-b border-r border-slate-800 px-2 py-1.5 text-center min-w-[90px] select-none relative"
                >
                  <div className="flex items-center justify-center gap-1">
                    <span className="text-slate-500 font-medium">{c}</span>
                    {canManage && onMapColumn && (
                      <span className="opacity-0 group-hover/col:opacity-100 transition-opacity">
                        <ColumnMappingDropdown col={c} current={columnMapping?.[c]} onSelect={onMapColumn} />
                      </span>
                    )}
                  </div>
                  {columnMapping?.[c] && (
                    <span className="block text-[9px] text-primary-400 font-semibold leading-none mt-0.5">
                      {FIELD_LABELS[columnMapping[c]]}
                    </span>
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, rowIdx) => (
              <tr
                key={rowIdx}
                className={`hover:bg-slate-900/60 group ${onSelectRow ? 'cursor-pointer' : ''}`}
                onClick={onSelectRow ? () => onSelectRow(row, cols) : undefined}
              >
                <td className="bg-slate-900/40 border-b border-r border-slate-800 px-2 py-1 text-slate-600 text-right select-none group-hover:bg-slate-800/60">
                  {onSelectRow
                    ? <span className="opacity-0 group-hover:opacity-100 text-primary-400 text-[10px] font-semibold">Usar</span>
                    : rowIdx + 1}
                </td>
                {cols.map((_, colIdx) => {
                  const val = row[colIdx] ?? ''
                  const isMatch = kw && val.toLowerCase().includes(kw)
                  return (
                    <td
                      key={colIdx}
                      className={[
                        'border-b border-r border-slate-800 px-3 py-1 whitespace-nowrap max-w-[220px] truncate cursor-context-menu',
                        isMatch ? 'text-amber-200 bg-amber-900/20' : 'text-slate-200',
                      ].join(' ')}
                      title={val}
                      onContextMenu={(e) => handleCellRightClick(e, row, colIdx)}
                    >
                      {val}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {sheets.length > 1 && (
        <div className="flex-shrink-0 bg-slate-900 border-t border-slate-700 flex items-end overflow-x-auto px-2 pt-1 gap-0.5 min-h-[36px]">
          {sheets.map(s => (
            <button
              key={s.name}
              onClick={() => setActiveSheet(s.name)}
              className={[
                'px-3 py-1.5 text-xs font-medium rounded-t-md border border-b-0 whitespace-nowrap transition-colors select-none',
                activeSheet === s.name
                  ? 'bg-slate-950 border-slate-600 text-slate-100 z-10'
                  : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-slate-200',
              ].join(' ')}
            >
              {s.name}
            </button>
          ))}
        </div>
      )}

      {contextMenu && (
        <CellContextMenu
          menu={contextMenu}
          columnMapping={columnMapping}
          crossRefs={crossRefs}
          hasPins={hasPins}
          onClose={() => setContextMenu(null)}
          onSearchValue={onSearchValue ?? (() => {})}
          onAddRowToStatement={onAddRowToStatement ?? (() => {})}
          onCotejar={(ref, row, colLetters) => onCotejarRow?.(ref, row, colLetters)}
        />
      )}
    </div>
  )
}

// ---------------------------------------------------------------------------
// MultiFileResultBlock — results grouped by sheet, sorted by match count desc
// ---------------------------------------------------------------------------

function SheetResultTable({
  rows,
  columnMapping,
  kw,
}: {
  rows: string[][]
  columnMapping?: Record<string, string>
  kw: string
}) {
  const colCount = Math.max(...rows.map(r => r.length), 1)
  const cols = Array.from({ length: colCount }, (_, i) => colLetter(i + 1))
  return (
    <div className="max-h-[280px] overflow-auto scrollbar-thin">
      <table className="text-xs border-collapse w-max min-w-full">
        <thead className="sticky top-0 z-10">
          <tr>
            <th className="bg-slate-950 border-b border-r border-slate-800 px-2 py-1.5 text-slate-600 text-center min-w-[2rem] select-none">#</th>
            {cols.map(c => (
              <th key={c} className="bg-slate-950 border-b border-r border-slate-800 px-2 py-1.5 text-center min-w-[90px] select-none">
                <span className="text-slate-500 font-medium">{c}</span>
                {columnMapping?.[c] && (
                  <span className="block text-[9px] text-primary-400 font-semibold leading-none mt-0.5">
                    {FIELD_LABELS[columnMapping[c]]}
                  </span>
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIdx) => (
            <tr key={rowIdx} className="hover:bg-slate-900/60">
              <td className="bg-slate-900/40 border-b border-r border-slate-800 px-2 py-1 text-slate-600 text-right select-none">
                {rowIdx + 1}
              </td>
              {cols.map((_, colIdx) => {
                const val = row[colIdx] ?? ''
                const isMatch = kw && val.toLowerCase().includes(kw)
                return (
                  <td
                    key={colIdx}
                    className={[
                      'border-b border-r border-slate-800 px-3 py-1 whitespace-nowrap max-w-[220px] truncate',
                      isMatch ? 'text-amber-200 bg-amber-900/20' : 'text-slate-200',
                    ].join(' ')}
                    title={val}
                  >
                    {val}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function MultiFileResultBlock({
  entry,
  columnMapping,
  keywordFilter,
}: {
  entry: { fileId: string; fileName: string; sheets: RawSheet[] }
  columnMapping?: Record<string, string>
  keywordFilter: string
}) {
  const kw = keywordFilter.trim().toLowerCase()

  const sheetMatches = entry.sheets
    .map(sheet => ({
      name: sheet.name,
      rows: (sheet.rows ?? []).filter(r => r.some(c => c !== '') && r.some(c => c.toLowerCase().includes(kw))),
    }))
    .filter(s => s.rows.length > 0)
    .sort((a, b) => b.rows.length - a.rows.length)

  const [activeTab, setActiveTab] = useState(sheetMatches[0]?.name ?? '')
  const [sheetFilter, setSheetFilter] = useState('')
  const [showSheetFilter, setShowSheetFilter] = useState(false)

  useEffect(() => {
    setActiveTab(sheetMatches[0]?.name ?? '')
    setSheetFilter('')
    setShowSheetFilter(false)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entry.fileId, keywordFilter])

  const tf = sheetFilter.trim().toLowerCase()
  const visibleSheets = tf
    ? sheetMatches.filter(s => s.name.toLowerCase().includes(tf))
    : sheetMatches

  useEffect(() => {
    if (tf && visibleSheets.length > 0) setActiveTab(visibleSheets[0].name)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tf])

  if (sheetMatches.length === 0) return null

  const rowCount = sheetMatches.reduce((n, s) => n + s.rows.length, 0)
  const activeSheet = visibleSheets.find(s => s.name === activeTab) ?? visibleSheets[0] ?? sheetMatches[0]

  return (
    <div className="rounded-lg border border-slate-700 overflow-hidden">
      {/* Card header: file name + row count + filter toggle */}
      <div className="bg-slate-800 border-b border-slate-700 px-3 py-2 flex items-center gap-2">
        <span className="text-xs font-semibold text-slate-100 truncate flex-1">{entry.fileName}</span>
        {showSheetFilter && (
          <div className="relative flex-shrink-0 w-40">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-500 pointer-events-none" />
            <input
              type="text"
              placeholder="Hoja…"
              value={sheetFilter}
              onChange={e => setSheetFilter(e.target.value)}
              autoFocus
              className="w-full bg-slate-700 border border-slate-600 rounded-lg pl-6 pr-6 py-1 text-xs text-slate-200 placeholder-slate-400 focus:outline-none focus:border-primary-500"
            />
            {sheetFilter && (
              <button
                onClick={() => setSheetFilter('')}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 p-0.5 hover:bg-slate-600 rounded transition-colors"
              >
                <X className="w-2.5 h-2.5 text-slate-400" />
              </button>
            )}
          </div>
        )}
        <span className="text-[10px] font-mono text-primary-300 flex-shrink-0">
          {rowCount} fila{rowCount !== 1 ? 's' : ''}
        </span>
        {sheetMatches.length > 1 && (
          <button
            onClick={() => { setShowSheetFilter(v => !v); setSheetFilter('') }}
            title={showSheetFilter ? 'Quitar filtro de hoja' : 'Filtrar por hoja'}
            className={[
              'flex-shrink-0 p-1 rounded-lg border transition-colors',
              showSheetFilter
                ? 'bg-primary-800 border-primary-600 text-primary-200'
                : 'bg-slate-700 border-slate-600 text-slate-400 hover:text-slate-200',
            ].join(' ')}
          >
            <Plus className="w-3 h-3" />
          </button>
        )}
      </div>

      {/* Table for active sheet */}
      {visibleSheets.length > 0
        ? <SheetResultTable rows={activeSheet.rows} columnMapping={columnMapping} kw={kw} />
        : (
          <div className="px-4 py-6 text-center text-xs text-slate-500">
            Sin hojas que coincidan con <span className="text-slate-300">&quot;{sheetFilter}&quot;</span>
          </div>
        )
      }

      {/* Sheet tabs */}
      {visibleSheets.length > 1 && (
        <div className="flex-shrink-0 bg-slate-900 border-t border-slate-700 flex items-end overflow-x-auto px-2 pt-1 gap-0.5 min-h-[36px]">
          {visibleSheets.map(sheet => {
            const isActive = sheet.name === activeTab
            return (
              <button
                key={sheet.name}
                onClick={() => setActiveTab(sheet.name)}
                className={[
                  'inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-b-md border border-t-0 whitespace-nowrap transition-colors select-none',
                  isActive
                    ? 'bg-slate-950 border-slate-600 text-slate-100 z-10'
                    : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-slate-200',
                ].join(' ')}
              >
                <span>{sheet.name}</span>
                <span className={[
                  'inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none',
                  isActive ? 'bg-primary-600 text-white' : 'bg-slate-600 text-slate-300',
                ].join(' ')}>
                  <Search className="w-2 h-2" />
                  {sheet.rows.length}
                </span>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

// ---------------------------------------------------------------------------
// CotejarPanel — side panel showing cross-ref lookup results
// ---------------------------------------------------------------------------

interface CotejarPanelProps {
  ref_: FileCrossReference
  joinValues: Record<string, string>
  targetFile: { drive_file_id: string; column_mapping: Record<string, string> } | undefined
  onClose: () => void
}

function CotejarPanel({ ref_, joinValues, targetFile, onClose }: CotejarPanelProps) {
  const { data, isFetching } = useQuery({
    queryKey: ['cotejar-rows', targetFile?.drive_file_id],
    queryFn: () => apiClient.get(`/sheets/${targetFile!.drive_file_id}/rows/`).then(r => r.data),
    enabled: !!targetFile,
    staleTime: 5 * 60_000,
  })

  const matchedRows: { sheetName: string; row: string[]; cols: string[] }[] = []

  if (data?.sheets && targetFile) {
    const tgtMapping = targetFile.column_mapping
    for (const sheet of data.sheets) {
      const rawRows: string[][] = sheet.rows ?? []
      const colCount = Math.max(...rawRows.map((r: string[]) => r.length), 1)
      const cols = Array.from({ length: colCount }, (_, i) => colLetter(i + 1))
      for (const row of rawRows) {
        const matches = ref_.join_fields.every(field => {
          const tgtCol = Object.entries(tgtMapping).find(([, f]) => f === field)?.[0]
          if (!tgtCol) return false
          const tgtVal = normalizeForCompare(row[colLetterToIndex(tgtCol)] ?? '')
          const srcVal = normalizeForCompare(joinValues[field] ?? '')
          if (!srcVal) return true
          return tgtVal.includes(srcVal) || srcVal.includes(tgtVal)
        })
        if (matches) matchedRows.push({ sheetName: sheet.name, row, cols })
      }
    }
  }

  return (
    <div className="absolute inset-y-0 right-0 w-[480px] bg-slate-900 border-l border-slate-700 flex flex-col shadow-2xl z-20">
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800 flex-shrink-0">
        <div>
          <p className="text-xs font-semibold text-slate-100 flex items-center gap-1.5">
            <ArrowRightLeft className="w-3.5 h-3.5 text-primary-400" />
            {ref_.target_file_name || `Archivo #${ref_.target_file}`}
          </p>
          <div className="flex flex-wrap gap-1 mt-1">
            {Object.entries(joinValues).map(([field, val]) => (
              <span key={field} className="inline-flex items-center gap-1 rounded-full bg-slate-800 border border-slate-700 px-2 py-0.5 text-[10px]">
                <span className="text-slate-400">{FIELD_LABELS[field] ?? field}:</span>
                <span className="font-semibold text-slate-100">{val}</span>
              </span>
            ))}
          </div>
        </div>
        <button onClick={onClose} className="p-1 hover:bg-slate-800 rounded-lg transition-colors">
          <X className="w-4 h-4 text-slate-400" />
        </button>
      </div>

      <div className="flex-1 overflow-auto">
        {isFetching ? (
          <div className="flex items-center justify-center h-32 text-slate-400 text-sm">Cargando…</div>
        ) : !targetFile ? (
          <div className="flex items-center justify-center h-32 text-slate-400 text-sm px-4 text-center">
            Configura el mapeo de columnas en el archivo de destino para usar esta función.
          </div>
        ) : matchedRows.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-40 text-center px-6">
            <SearchXIcon className="w-10 h-10 text-slate-700 mb-3" />
            <p className="text-sm text-slate-400">No se encontraron coincidencias</p>
            <p className="text-xs text-slate-600 mt-1">
              con {ref_.join_fields.map(f => `${FIELD_LABELS[f] ?? f}="${joinValues[f] ?? ''}"`).join(' y ')}
            </p>
          </div>
        ) : (
          <table className="text-xs border-collapse w-full">
            <thead className="sticky top-0">
              <tr>
                <th className="bg-slate-800 border-b border-slate-700 px-2 py-1.5 text-left text-slate-400 font-medium text-[10px] uppercase">Pestaña</th>
                {matchedRows[0].cols.map(c => (
                  <th key={c} className="bg-slate-800 border-b border-slate-700 px-3 py-1.5 text-left text-slate-400 font-medium text-[10px] uppercase whitespace-nowrap">
                    {c}
                    {targetFile.column_mapping[c] && (
                      <span className="ml-1 text-primary-400 normal-case">{FIELD_LABELS[targetFile.column_mapping[c]]}</span>
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {matchedRows.map((item, i) => (
                <tr key={i} className="hover:bg-slate-800/50">
                  <td className="border-b border-slate-800 px-2 py-1 text-slate-500 whitespace-nowrap">{item.sheetName}</td>
                  {item.cols.map((_, ci) => (
                    <td key={ci} className="border-b border-slate-800 px-3 py-1 text-slate-200 whitespace-nowrap max-w-[160px] truncate" title={item.row[ci] ?? ''}>
                      {item.row[ci] ?? ''}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// ResultsPanel
// ---------------------------------------------------------------------------

interface MultiFileEntry {
  fileId: string
  fileName: string
  sheets: RawSheet[]
}

interface ResultsPanelProps {
  sheetName?: string
  isLoading?: boolean
  onKeywordSearch?: (keyword: string) => void
  keywordQuery?: string
  isSearchingKeyword?: boolean
  metadata?: Record<string, string>
  rawSheets?: RawSheet[]
  columnMapping?: Record<string, string>
  onMapColumn?: (col: string, field: string | null) => void
  canManage?: boolean
  crossRefs?: FileCrossReference[]
  expenseCategories?: ExpenseCategory[]
  onSearchValue?: (value: string) => void
  onAddRowToStatement?: (mappedValues: Record<string, string>) => void
  hasPins?: boolean
  multiFileData?: MultiFileEntry[]
}

export const ResultsPanel: React.FC<ResultsPanelProps> = ({
  sheetName,
  isLoading = false,
  onKeywordSearch,
  keywordQuery = '',
  isSearchingKeyword = false,
  metadata = {},
  rawSheets,
  columnMapping,
  onMapColumn,
  canManage = false,
  crossRefs = [],
  expenseCategories = [],
  onSearchValue,
  onAddRowToStatement,
  hasPins,
  multiFileData,
}) => {
  const [keywordInput, setKeywordInput] = useState(keywordQuery)
  const [cotejando, setCotejando] = useState<{
    ref: FileCrossReference
    joinValues: Record<string, string>
  } | null>(null)

  useEffect(() => { setKeywordInput(keywordQuery) }, [keywordQuery])
  useEffect(() => { setCotejando(null) }, [sheetName])

  const allDriveFiles = expenseCategories.flatMap(c => c.drive_files)

  function handleCotejarRow(ref: FileCrossReference, row: string[], _colLetters: string[]) {
    if (!columnMapping) return
    const joinValues: Record<string, string> = {}
    for (const field of ref.join_fields) {
      const col = Object.entries(columnMapping).find(([, f]) => f === field)?.[0]
      if (col) {
        const idx = colLetterToIndex(col)
        const val = row[idx] ?? ''
        if (val) joinValues[field] = val
      }
    }
    setCotejando({ ref, joinValues })
  }

  const targetFile = cotejando
    ? allDriveFiles.find(f => f.id === cotejando.ref.target_file)
    : undefined

  const isMultiMode = !!multiFileData && multiFileData.length > 0
  const showHeader = sheetName || isMultiMode

  return (
    <main className="h-full bg-slate-950 flex flex-col overflow-hidden relative">
      {showHeader && (
        <div className="flex-shrink-0 bg-slate-900 border-b border-slate-800 px-4 py-3 space-y-2">
          {sheetName ? (
            <>
              <p className="text-xs text-slate-400">
                <span className="font-medium text-slate-100">Archivo:</span> {sheetName}
              </p>
              {Object.keys(metadata).length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {Object.entries(metadata).map(([key, value]) => (
                    <span key={key} className="inline-flex items-center gap-1.5 rounded-full bg-slate-800 border border-slate-700 px-3 py-1 text-xs">
                      <span className="text-slate-400">{key}:</span>
                      <span className="font-semibold text-slate-100">{value}</span>
                    </span>
                  ))}
                </div>
              )}
            </>
          ) : (
            <p className="text-xs text-slate-400">
              <span className="font-medium text-slate-100">{multiFileData!.length}</span>
              {' '}archivo{multiFileData!.length !== 1 ? 's' : ''} con coincidencias para{' '}
              <span className="font-semibold text-primary-300">{keywordQuery}</span>
            </p>
          )}
          {onKeywordSearch && (
            <div className="flex items-center gap-2">
              {/* Keyword filter */}
              <div className="relative flex-1 min-w-0">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
                <input
                  type="text"
                  placeholder={isMultiMode ? 'Buscar en archivos pinneados…' : 'Buscar dentro del archivo (ej: PALM77)…'}
                  value={keywordInput}
                  onChange={(e) => setKeywordInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && keywordInput.trim()) onKeywordSearch(keywordInput.trim())
                  }}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl pl-9 pr-3 py-2 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-primary-600"
                  autoComplete="off"
                />
                {keywordInput && (
                  <button
                    onClick={() => { setKeywordInput(''); onKeywordSearch('') }}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 hover:bg-slate-700 rounded transition-colors"
                  >
                    <X className="w-3.5 h-3.5 text-slate-400" />
                  </button>
                )}
              </div>

              <button
                onClick={() => keywordInput.trim() && onKeywordSearch(keywordInput.trim())}
                disabled={!keywordInput.trim() || isSearchingKeyword}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-primary-700 hover:bg-primary-600 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-medium transition-colors flex-shrink-0"
              >
                {isSearchingKeyword
                  ? <span className="inline-block w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  : <Search className="w-3.5 h-3.5" />}
                Buscar
              </button>

            </div>
          )}
        </div>
      )}

      <div className="flex-1 overflow-hidden flex flex-col">
        {isLoading || (!sheetName && !isMultiMode) ? (
          <div className="flex-1 flex items-center justify-center px-6 py-12">
            <div className="text-center">
              {isLoading ? (
                <div className="w-12 h-12 border-[3px] border-slate-700 border-t-primary-400 rounded-full animate-spin mx-auto mb-4" />
              ) : (
                <div className="w-16 h-16 rounded-2xl bg-slate-800/60 border border-slate-700 flex items-center justify-center mx-auto mb-4">
                  <Search className="w-7 h-7 text-slate-500" />
                </div>
              )}
              <h2 className="text-xl font-semibold text-slate-100 mb-2">
                {isLoading ? 'Cargando…' : 'Selecciona un archivo'}
              </h2>
              <p className="text-slate-400 max-w-md">
                {isLoading ? 'Leyendo el contenido del archivo…' : 'Elige un archivo del panel izquierdo para ver el contenido'}
              </p>
            </div>
          </div>
        ) : isMultiMode ? (
          <div className="flex-1 overflow-y-auto scrollbar-thin p-3 space-y-3">
            {multiFileData!.map((entry) => {
              const catFile = allDriveFiles.find(f => f.drive_file_id === entry.fileId)
              return (
                <MultiFileResultBlock
                  key={entry.fileId}
                  entry={entry}
                  columnMapping={catFile?.column_mapping}
                  keywordFilter={keywordQuery}
                />
              )
            })}
          </div>
        ) : (
          <SpreadsheetGrid
            sheets={rawSheets ?? []}
            columnMapping={columnMapping}
            onMapColumn={onMapColumn}
            canManage={canManage}
            crossRefs={crossRefs}
            onCotejarRow={handleCotejarRow}
            onSearchValue={onSearchValue}
            onAddRowToStatement={onAddRowToStatement}
            hasPins={hasPins}
            keywordFilter={keywordQuery}
          />
        )}
      </div>

      {cotejando && (
        <CotejarPanel
          ref_={cotejando.ref}
          joinValues={cotejando.joinValues}
          targetFile={targetFile}
          onClose={() => setCotejando(null)}
        />
      )}
    </main>
  )
}
