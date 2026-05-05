'use client'

import React, { useCallback, useEffect, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { AlertTriangle, Plus, X, Search } from 'lucide-react'
import clsx from 'clsx'
import { spreadsheetsApi, expenseCategoriesApi } from '@/lib/services'
import { FIELD_LABELS } from '@/components/ColumnMappingDropdown'
import { cellMatchesTerm, normalizeDate, normalizeDateRange } from '@/lib/dates'
import { SheetPicker } from './DriveRowPickerModal'
import { Modal } from './Modal'
import apiClient from '@/lib/api'
import type { CategoryDriveFile, LineForm } from '../types'

// ─── Internal types ────────────────────────────────────────────────────────────

type FieldChip = {
  field: keyof LineForm
  value: string
  stepIndex: number
  label: string
}

type StepFile = {
  primaryFileId: string | null
  fallbackFileId: string | null
}

type ChainStep = {
  id: string
  file: StepFile
  activeSheetName: string | null
  keyword: string
  usingFallback: boolean
}

// ─── Utilities ─────────────────────────────────────────────────────────────────

function filterRows(rows: string[][], keyword: string): string[][] {
  const terms = keyword.trim().split(/\s+/).filter(Boolean)
  if (terms.length === 0) return rows
  return rows.filter(row =>
    terms.some(term => row.some(cell => cellMatchesTerm(term, cell)))
  )
}

function deriveKeywordForStep(chips: FieldChip[]): string {
  return chips.map(c => c.value).filter(Boolean).join(' ')
}

function makeStep(primaryFile: CategoryDriveFile | null, keyword: string): ChainStep {
  return {
    id: crypto.randomUUID(),
    file: { primaryFileId: primaryFile?.drive_file_id ?? null, fallbackFileId: null },
    activeSheetName: null,
    keyword,
    usingFallback: false,
  }
}

// ─── ChainStepPanel ────────────────────────────────────────────────────────────

type ChainStepPanelProps = {
  step: ChainStep
  stepIndex: number
  driveFiles: CategoryDriveFile[]
  categoryId?: number
  canManage?: boolean
  chips: FieldChip[]
  prevChips: FieldChip[]   // chips acumulados de pasos anteriores
  onUpdateStep: (id: string, patch: Partial<ChainStep>) => void
  onFallbackChange: (id: string, usingFallback: boolean) => void
  onSelectRow: (values: Partial<LineForm>, stepIndex: number) => void
  onSelectCell: (field: keyof LineForm, value: string, stepIndex: number) => void
  onRemove: (id: string) => void
  isOnly: boolean
}

function ChainStepPanel({
  step, stepIndex, driveFiles, categoryId, canManage, chips, prevChips,
  onUpdateStep, onFallbackChange, onSelectRow, onSelectCell, onRemove, isOnly,
}: ChainStepPanelProps) {
  const qc = useQueryClient()
  const [showFallback, setShowFallback] = useState(false)

  const primaryFile = step.file.primaryFileId
    ? (driveFiles.find(f => f.drive_file_id === step.file.primaryFileId) ?? null)
    : null
  const fallbackFile = step.file.fallbackFileId
    ? driveFiles.find(f => f.drive_file_id === step.file.fallbackFileId) ?? null
    : null

  // Pre-load primary and fallback data so switch is instant
  const { data: primaryData } = useQuery({
    queryKey: ['drive-rows-picker', step.file.primaryFileId],
    queryFn: () => spreadsheetsApi.rows(step.file.primaryFileId!),
    staleTime: 5 * 60_000,
    enabled: !!step.file.primaryFileId,
  })
  const { data: fallbackData } = useQuery({
    queryKey: ['drive-rows-picker', step.file.fallbackFileId ?? ''],
    queryFn: () => spreadsheetsApi.rows(step.file.fallbackFileId!),
    staleTime: 5 * 60_000,
    enabled: !!step.file.fallbackFileId,
  })

  // Derive active sheet rows
  const sortSheets = (sheets: { name: string; rows: string[][] }[]) =>
    [...sheets].sort((a, b) => {
      const ca = /^copia de /i.test(a.name)
      const cb = /^copia de /i.test(b.name)
      if (ca === cb) return 0
      return ca ? 1 : -1
    })

  const primarySheets = primaryData ? sortSheets(primaryData.sheets) : []
  const primaryActiveSheet = primarySheets.find(s => s.name === (step.activeSheetName ?? primarySheets[0]?.name))
    ?? primarySheets[0]
  const primaryRows = filterRows(primaryActiveSheet?.rows ?? [], step.keyword)

  const fallbackSheets = fallbackData ? sortSheets(fallbackData.sheets) : []
  const fallbackActiveSheet = fallbackSheets[0]
  const fallbackRows = filterRows(fallbackActiveSheet?.rows ?? [], step.keyword)

  const shouldUseFallback =
    !!step.file.fallbackFileId &&
    primaryRows.length === 0 &&
    fallbackRows.length > 0

  useEffect(() => {
    onFallbackChange(step.id, shouldUseFallback)
  }, [shouldUseFallback]) // eslint-disable-line react-hooks/exhaustive-deps

  const activeFile = step.usingFallback ? (fallbackFile ?? primaryFile) : primaryFile
  const activeMapping = activeFile?.column_mapping ?? {}

  async function handleMapColumn(col: string, field: string | null) {
    if (!categoryId || !activeFile) return
    const newMapping = { ...activeFile.column_mapping }
    if (field === null) delete newMapping[col]
    else newMapping[col] = field
    await apiClient.patch(`/expense-categories/${categoryId}/files/`, {
      drive_file_id: activeFile.drive_file_id,
      column_mapping: newMapping,
    })
    qc.invalidateQueries({ queryKey: ['expense-categories'] })
  }

  async function handleSetFreeze(rows: number, cols: number) {
    if (!categoryId || !activeFile) return
    await expenseCategoriesApi.setFreeze(categoryId, activeFile.drive_file_id, rows, cols)
    qc.invalidateQueries({ queryKey: ['expense-categories'] })
  }

  const handleSetFreezeColumns = (cols: number) => {
    const rows = activeFile?.frozen_rows ?? 0
    return handleSetFreeze(rows, cols)
  }

  const handleSetFreezeRows = (rows: number) => {
    const cols = activeFile?.frozen_columns ?? 0
    return handleSetFreeze(rows, cols)
  }

  return (
    <div className="rounded-lg border border-slate-700 flex flex-col">
      {/* ─── BARRA SUPERIOR (UNA SOLA LÍNEA FLEX) ─── */}
      <div className="bg-slate-800 border-b border-slate-700 px-3 py-2 flex-shrink-0 flex items-center gap-2">
        <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider flex-shrink-0 whitespace-nowrap">
          Paso {stepIndex + 1}
        </span>

        <select
          className="flex-shrink-0 w-40 bg-slate-900 border border-slate-700 rounded px-2 py-1 text-xs text-slate-200 focus:outline-none focus:border-primary-600"
          value={step.file.primaryFileId ?? ''}
          onChange={e => onUpdateStep(step.id, { file: { ...step.file, primaryFileId: e.target.value || null }, activeSheetName: null, usingFallback: false })}
        >
          {!step.file.primaryFileId && (
            <option value="" disabled>— Selecciona un archivo —</option>
          )}
          {driveFiles.map(f => (
            <option key={f.drive_file_id} value={f.drive_file_id}>
              {f.drive_file_name || f.drive_file_id}
            </option>
          ))}
        </select>

        {driveFiles.length > 1 && (
          <>
            <button
              onClick={() => setShowFallback(v => !v)}
              title="Archivo alternativo si no hay resultados"
              className={[
                'flex-shrink-0 px-2 py-1 text-[10px] rounded border transition-colors whitespace-nowrap',
                showFallback || step.file.fallbackFileId
                  ? 'border-amber-600 text-amber-300 bg-amber-900/20'
                  : 'border-slate-600 text-slate-400 hover:text-slate-200',
              ].join(' ')}
            >
              Si no → alternativo
            </button>

            {showFallback && (
              <select
                className="flex-shrink-0 w-40 bg-slate-900 border border-slate-700 rounded px-2 py-1 text-[10px] text-slate-200 focus:outline-none focus:border-amber-600"
                value={step.file.fallbackFileId ?? ''}
                onChange={e => onUpdateStep(step.id, {
                  file: { ...step.file, fallbackFileId: e.target.value || null },
                  usingFallback: false,
                })}
              >
                <option value="">(sin alternativo)</option>
                {driveFiles
                  .filter(f => f.drive_file_id !== step.file.primaryFileId)
                  .map(f => (
                    <option key={f.drive_file_id} value={f.drive_file_id}>
                      {f.drive_file_name || f.drive_file_id}
                    </option>
                  ))}
              </select>
            )}
          </>
        )}

        {/* Keyword search input */}
        <div className="relative flex-1 min-w-0">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500 pointer-events-none" />
          <input
            type="text"
            placeholder="Buscar en archivo…"
            value={step.keyword ?? ''}
            onChange={(e) => onUpdateStep(step.id, { keyword: e.target.value })}
            className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-1 pl-8 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-primary-600"
            autoComplete="off"
          />
          {step.keyword && (
            <button
              onClick={() => onUpdateStep(step.id, { keyword: '' })}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 hover:bg-slate-700 rounded transition-colors"
            >
              <X className="w-3 h-3 text-slate-400" />
            </button>
          )}
        </div>

        {/* Chips de filtros (si hay) */}
        {prevChips.length > 0 && (
          <div className="flex items-center gap-1 flex-1">
            {prevChips.map((chip, i) => (
              <button
                key={i}
                type="button"
                onClick={() => onUpdateStep(step.id, { keyword: chip.value })}
                title={`Buscar por ${chip.label}: ${chip.value}`}
                className="flex-shrink-0 inline-flex items-center gap-1 rounded-full bg-slate-700 border border-slate-600 hover:border-primary-500 hover:bg-primary-900/40 px-2 py-0.5 text-[10px] transition-colors"
              >
                <span className="text-slate-400">{chip.label}:</span>
                <span className="font-medium text-slate-200 max-w-[60px] truncate">{chip.value}</span>
              </button>
            ))}
          </div>
        )}

        {!isOnly && (
          <button
            onClick={() => onRemove(step.id)}
            className="flex-shrink-0 p-1 hover:bg-slate-700 rounded transition-colors ml-auto"
          >
            <X className="w-3.5 h-3.5 text-slate-400" />
          </button>
        )}
      </div>

      {/* Fallback active banner */}
      {step.usingFallback && (
        <div className="bg-amber-900/30 border-b border-amber-700/40 px-3 py-1 flex items-center gap-2 flex-shrink-0">
          <AlertTriangle className="w-3 h-3 text-amber-400 flex-shrink-0" />
          <span className="text-[11px] text-amber-300 flex-1 truncate">
            Mostrando: <strong>{fallbackFile?.drive_file_name}</strong>
          </span>
          <button
            onClick={() => onUpdateStep(step.id, { usingFallback: false })}
            className="text-[10px] text-amber-400 hover:text-amber-200 underline flex-shrink-0"
          >
            Volver
          </button>
        </div>
      )}

      {/* ─── BLOQUE INFERIOR: SheetPicker (hojas + búsqueda + grid) ─── */}
      {activeFile && (
        <SheetPicker
          fileId={activeFile.drive_file_id}
          mapping={activeMapping}
          categoryId={categoryId}
          initialKeyword={step.keyword}
          keyword={step.keyword}
          canManage={canManage && !step.usingFallback}
          onMapColumn={canManage && categoryId && !step.usingFallback ? handleMapColumn : undefined}
          activeSheet={step.usingFallback ? undefined : step.activeSheetName}
          onSheetChange={name => onUpdateStep(step.id, { activeSheetName: name })}
          onSelectRow={values => onSelectRow(values, stepIndex)}
          onSelectCell={(field, value) => onSelectCell(field, value, stepIndex)}
          frozenRows={activeFile.frozen_rows}
          frozenColumns={activeFile.frozen_columns}
          onSetFreezeColumns={canManage && categoryId && !step.usingFallback ? handleSetFreezeColumns : undefined}
          onSetFreezeRows={canManage && categoryId && !step.usingFallback ? handleSetFreezeRows : undefined}
          maxHeight="350px"
        />
      )}
    </div>
  )
}

// ─── AccumulatedChipsBar ───────────────────────────────────────────────────────

function AccumulatedChipsBar({
  chips,
  onRemove,
  onEdit,
}: {
  chips: FieldChip[]
  onRemove: (idx: number) => void
  onEdit: (idx: number, newValue: string) => void
}) {
  const [editingIdx, setEditingIdx] = useState<number | null>(null)
  const [editingValue, setEditingValue] = useState('')

  function startEdit(i: number) {
    setEditingIdx(i)
    setEditingValue(chips[i].value)
  }

  function commitEdit() {
    if (editingIdx !== null && editingValue.trim()) {
      onEdit(editingIdx, editingValue.trim())
    }
    setEditingIdx(null)
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') commitEdit()
    if (e.key === 'Escape') setEditingIdx(null)
  }

  if (chips.length === 0) {
    return (
      <div className="px-3 py-2 text-[11px] text-slate-500 italic">
        Haz clic en una celda o en &quot;Agregar datos&quot; para acumular campos…
      </div>
    )
  }
  return (
    <div className="px-3 py-2 flex flex-wrap gap-1.5">
      {chips.map((chip, i) => (
        <span
          key={i}
          className="inline-flex items-center gap-1 rounded-full bg-primary-900/40 border border-primary-700/50 px-2 py-0.5 text-[11px]"
        >
          <span className="text-primary-400">{chip.label}:</span>
          {editingIdx === i ? (
            <input
              autoFocus
              value={editingValue}
              onChange={e => setEditingValue(e.target.value)}
              onBlur={commitEdit}
              onKeyDown={handleKeyDown}
              className="font-medium text-primary-100 bg-primary-900/60 border border-primary-500 rounded px-1 w-24 text-[11px] outline-none"
            />
          ) : (
            <button
              onClick={() => startEdit(i)}
              title="Clic para editar"
              className="font-medium text-primary-200 max-w-[120px] truncate hover:text-white hover:underline transition-colors"
            >
              {chip.value}
            </button>
          )}
          <button onClick={() => onRemove(i)} className="ml-0.5 hover:text-red-300 transition-colors">
            <X className="w-2.5 h-2.5 text-primary-400 hover:text-red-300" />
          </button>
        </span>
      ))}
    </div>
  )
}

// ─── DropZonePanel ────────────────────────────────────────────────────────────

const FORM_FIELDS: (keyof LineForm)[] = ['date', 'payee', 'monto']

type DropZonePanelProps = {
  chips: FieldChip[]
  onDrop: (field: keyof LineForm, value: string, stepIndex: number) => void
  currency: 'MXN' | 'USD'
  onCurrencyChange: (c: 'MXN' | 'USD') => void
  exchangeRate: string
  onExchangeRateChange: (rate: string) => void
}

function DropZonePanel({
  chips, onDrop, currency, onCurrencyChange, exchangeRate, onExchangeRateChange,
}: DropZonePanelProps) {
  const [overField, setOverField] = useState<keyof LineForm | null>(null)
  const [isDragging, setIsDragging] = useState(false)

  useEffect(() => {
    const start = () => setIsDragging(true)
    const end = () => { setIsDragging(false); setOverField(null) }
    document.addEventListener('dragstart', start)
    document.addEventListener('dragend', end)
    return () => {
      document.removeEventListener('dragstart', start)
      document.removeEventListener('dragend', end)
    }
  }, [])

  return (
    <div className="flex flex-col h-full gap-2">
      <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider px-0.5">
        Campos del formulario
      </span>

      {/* Drop zones */}
      <div className="grid grid-cols-2 gap-1.5">
        {FORM_FIELDS.map(field => {
          const chip = chips.find(c => c.field === field)
          const isOver = overField === field
          return (
            <div
              key={field}
              onDragOver={(e) => { e.preventDefault(); setOverField(field) }}
              onDragLeave={() => setOverField(null)}
              onDrop={(e) => {
                e.preventDefault()
                setOverField(null)
                const raw = e.dataTransfer.getData('text/plain')
                const stepIdx = parseInt(e.dataTransfer.getData('application/step-index') || '0')
                const value = field === 'date'
                  ? (normalizeDateRange(raw)?.from ?? (normalizeDate(raw) || raw))
                  : raw
                if (value.trim()) onDrop(field, value, stepIdx)
              }}
              className={clsx(
                'rounded-md border px-2 py-1.5 transition-all',
                isOver && 'border-primary-500 bg-primary-900/40 ring-1 ring-primary-500/30 scale-[1.02]',
                !isOver && chip && 'border-primary-800/50 bg-slate-800/60',
                !isOver && !chip && isDragging && 'border-slate-600 border-dashed bg-slate-800/20',
                !isOver && !chip && !isDragging && 'border-dashed border-slate-800 bg-slate-800/10',
              )}
            >
              <div className="text-[9px] font-semibold text-slate-500 uppercase tracking-wider mb-0.5">
                {FIELD_LABELS[field]}
              </div>
              {chip ? (
                <div className="text-xs text-primary-300 font-medium truncate">{chip.value}</div>
              ) : (
                <div className={clsx('text-[10px] italic', isDragging ? 'text-slate-500' : 'text-slate-700')}>
                  {isDragging ? 'Arrastra aquí' : '—'}
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* Moneda y tipo de cambio */}
      <div className="rounded-md border border-slate-700 bg-slate-800/40 px-2 py-2 flex flex-col gap-1.5">
        <span className="text-[9px] font-semibold text-slate-500 uppercase tracking-wider">Moneda</span>
        <div className="flex gap-1">
          {(['MXN', 'USD'] as const).map(c => (
            <button
              key={c}
              type="button"
              onClick={() => onCurrencyChange(c)}
              className={clsx(
                'flex-1 py-1 rounded text-xs font-semibold transition-colors',
                currency === c
                  ? 'bg-primary-700 text-white'
                  : 'bg-slate-700/50 text-slate-400 hover:text-slate-200',
              )}
            >
              {c}
            </button>
          ))}
        </div>
        {currency === 'USD' && (
          <div className="flex items-center gap-1.5 mt-0.5">
            <span className="text-[10px] text-slate-500 whitespace-nowrap">1 USD =</span>
            <input
              type="number"
              min="0"
              step="0.01"
              placeholder="0.00"
              value={exchangeRate}
              onChange={e => onExchangeRateChange(e.target.value)}
              className="flex-1 bg-slate-900 border border-slate-600 rounded px-2 py-1 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-primary-600"
            />
            <span className="text-[10px] text-slate-500">MXN</span>
          </div>
        )}
      </div>
    </div>
  )
}

// ─── ChainedSearchModal ────────────────────────────────────────────────────────

type ChainedSearchModalProps = {
  driveFiles: CategoryDriveFile[]
  categoryId?: number
  canManage?: boolean
  propertyName?: string
  propertyCode?: string
  savedSequence?: Array<{ primaryFileId: string | null; fallbackFileId: string | null }>
  onSelectRow: (values: Partial<LineForm>) => void
  onClose: () => void
}

export function ChainedSearchModal({
  driveFiles,
  categoryId,
  canManage = false,
  propertyName,
  propertyCode,
  savedSequence,
  onSelectRow,
  onClose,
}: ChainedSearchModalProps) {
  const [steps, setSteps] = useState<ChainStep[]>(() => {
    if (savedSequence && savedSequence.length > 0) {
      return savedSequence.map(s => {
        const file = driveFiles.find(f => f.drive_file_id === s.primaryFileId) ?? null
        const step = makeStep(file, '')
        return { ...step, file: { primaryFileId: s.primaryFileId, fallbackFileId: s.fallbackFileId } }
      })
    }
    return [makeStep(driveFiles[0] ?? null, '')]
  })
  const [chips, setChips] = useState<FieldChip[]>([])
  const [currency, setCurrency] = useState<'MXN' | 'USD'>('MXN')
  const [exchangeRate, setExchangeRate] = useState<string>('')

  function updateStep(id: string, patch: Partial<ChainStep>) {
    setSteps(prev => prev.map(s => s.id === id ? { ...s, ...patch } : s))
  }

  function handleFallbackChange(id: string, usingFallback: boolean) {
    setSteps(prev => prev.map(s => s.id === id ? { ...s, usingFallback } : s))
  }

  function addChipsFromPartial(values: Partial<LineForm>, stepIndex: number) {
    const newChips: FieldChip[] = Object.entries(values)
      .filter(([, v]) => v !== undefined && v !== '')
      .map(([field, value]) => ({
        field: field as keyof LineForm,
        value: value as string,
        stepIndex,
        label: FIELD_LABELS[field] ?? field,
      }))
    setChips(prev => {
      const filtered = prev.filter(c =>
        !(c.stepIndex === stepIndex && newChips.some(n => n.field === c.field))
      )
      return [...filtered, ...newChips]
    })
  }

  function handleSelectCell(field: keyof LineForm, value: string, stepIndex: number) {
    if (!value.trim()) return
    const chip: FieldChip = { field, value, stepIndex, label: FIELD_LABELS[field] ?? field }
    setChips(prev => {
      const filtered = prev.filter(c => !(c.stepIndex === stepIndex && c.field === field))
      return [...filtered, chip]
    })
  }

  function removeChip(idx: number) {
    setChips(prev => prev.filter((_, i) => i !== idx))
  }

  function editChip(idx: number, newValue: string) {
    setChips(prev => prev.map((c, i) => i === idx ? { ...c, value: newValue } : c))
  }

  // Cuando los chips cambian, actualizar el keyword de todos los pasos > 0
  useEffect(() => {
    const keyword = deriveKeywordForStep(chips)
    setSteps(prev => prev.map((s, i) => i === 0 ? s : { ...s, keyword }))
  }, [chips])

  const addStep = useCallback(() => {
    const usedIds = new Set(steps.map(s => s.file.primaryFileId))
    const nextFile = driveFiles.find(f => !usedIds.has(f.drive_file_id)) ?? null
    const keyword = deriveKeywordForStep(chips)
    setSteps(prev => [...prev, makeStep(nextFile, keyword)])
  }, [steps, chips, driveFiles])

  function removeStep(id: string) {
    setSteps(prev => {
      const next = prev.filter(s => s.id !== id)
      return next.length > 0 ? next : prev
    })
  }

  function handleFinish() {
    const merged: Partial<LineForm> = {}
    for (const chip of chips) {
      if (chip.field === 'memo' && merged.memo) {
        merged.memo = `${merged.memo} | ${chip.value}`
      } else {
        (merged as Record<string, string>)[chip.field] = chip.value
      }
    }
    merged.currency = currency
    if (currency === 'USD' && exchangeRate) merged.usd_exchange_rate = exchangeRate
    if (canManage && categoryId) {
      expenseCategoriesApi.saveStepSequence(
        categoryId,
        steps.map(s => ({ primaryFileId: s.file.primaryFileId, fallbackFileId: s.file.fallbackFileId })),
      ).catch(() => {})
    }
    onSelectRow(merged)
    onClose()
  }

  return (
    <Modal title="Búsqueda encadenada" onClose={onClose} wide elevated>
      <div className="flex flex-col gap-0" style={{ minHeight: '480px', maxHeight: '75vh' }}>

        {/* Header: 2-column layout */}
        <div className="flex-shrink-0 flex gap-3 mb-3">
          {/* Left column: property + accumulated chips */}
          <div className="flex-1 flex flex-col gap-2 min-w-0">
            {(propertyName || propertyCode) && (
              <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-800 border border-slate-700">
                <span className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">Propiedad</span>
                {propertyCode && (
                  <span className="px-2 py-0.5 rounded-full bg-primary-900/50 border border-primary-700/50 text-primary-300 text-xs font-mono font-semibold">
                    {propertyCode}
                  </span>
                )}
                {propertyName && (
                  <span className="text-sm text-slate-200 truncate">{propertyName}</span>
                )}
              </div>
            )}
            <div className="rounded-lg border border-slate-700 bg-slate-800/50 flex-1">
              <div className="px-3 py-1.5 border-b border-slate-700">
                <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                  Datos seleccionados ({chips.length})
                </span>
              </div>
              <AccumulatedChipsBar chips={chips} onRemove={removeChip} onEdit={editChip} />
            </div>
          </div>

          {/* Right column: drop zones */}
          <div className="w-[210px] flex-shrink-0">
            <DropZonePanel
              chips={chips}
              onDrop={handleSelectCell}
              currency={currency}
              onCurrencyChange={setCurrency}
              exchangeRate={exchangeRate}
              onExchangeRateChange={setExchangeRate}
            />
          </div>
        </div>

        {/* Steps */}
        <div className="flex-1 overflow-y-auto space-y-3 pr-0.5">
          {steps.map((step, i) => (
            <ChainStepPanel
              key={step.id}
              step={step}
              stepIndex={i}
              driveFiles={driveFiles}
              categoryId={categoryId}
              canManage={canManage}
              chips={chips}
              prevChips={chips.filter(c => c.stepIndex < i)}
              onUpdateStep={updateStep}
              onFallbackChange={handleFallbackChange}
              onSelectRow={(values, si) => addChipsFromPartial(values, si)}
              onSelectCell={handleSelectCell}
              onRemove={removeStep}
              isOnly={steps.length === 1}
            />
          ))}

          {/* Add step */}
          {driveFiles.length > 0 && (
            <button
              onClick={addStep}
              className="w-full flex items-center justify-center gap-2 py-2 rounded-lg border border-dashed border-slate-600 text-slate-400 hover:border-primary-600 hover:text-primary-300 text-xs transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              Agregar paso (otro documento)
            </button>
          )}
        </div>

        {/* Footer */}
        <div className="flex-shrink-0 flex justify-end gap-2 pt-3 mt-3 border-t border-slate-800">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-sm text-slate-400 hover:bg-slate-800 transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={handleFinish}
            disabled={chips.length === 0}
            className="px-4 py-2 rounded-xl text-sm font-medium bg-primary-700 hover:bg-primary-600 disabled:opacity-40 disabled:cursor-not-allowed text-white transition-colors"
          >
            Usar estos datos ({chips.length})
          </button>
        </div>
      </div>
    </Modal>
  )
}
