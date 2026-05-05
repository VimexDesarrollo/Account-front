'use client'

import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import apiClient from '@/lib/api'
import { expenseCategoriesApi } from '@/lib/services'
import { Modal } from './Modal'
import { SheetPicker } from './SheetPicker'
import type { CategoryDriveFile, LineForm } from '../types'

// Re-exports para compatibilidad con ChainedSearchModal
export { SheetPicker, mapRowToForm } from './SheetPicker'
export type { SheetPickerProps } from './SheetPicker'

type DriveRowPickerModalProps = {
  open: boolean
  driveFiles: CategoryDriveFile[]
  categoryId?: number
  canManage?: boolean
  propertyName?: string
  propertyCode?: string
  onClose: () => void
  onSelectRow: (values: Partial<LineForm>) => void
}

export function DriveRowPickerModal({
  open,
  driveFiles,
  categoryId,
  canManage = false,
  propertyName,
  propertyCode,
  onClose,
  onSelectRow,
}: DriveRowPickerModalProps) {
  const qc = useQueryClient()
  const [selectedFileId, setSelectedFileId] = useState<string | null>(null)

  if (!open) return null

  const activeFileId = selectedFileId ?? driveFiles[0]?.drive_file_id ?? null
  const activeFile = driveFiles.find(f => f.drive_file_id === activeFileId) ?? driveFiles[0]

  function handleSelectRow(values: Partial<LineForm>) {
    onSelectRow(values)
    onClose()
  }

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
    <Modal title="Buscar en Drive" onClose={onClose} wide elevated>
      <div className="flex flex-col gap-3 flex-1 min-h-0">

        {(propertyName || propertyCode) && (
          <div className="flex-shrink-0 flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-800 border border-slate-700">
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

        {driveFiles.length > 1 && (
          <div className="flex-shrink-0">
            <label className="block text-xs text-slate-400 mb-1">Archivo</label>
            <select
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-primary-600"
              value={activeFileId ?? ''}
              onChange={e => setSelectedFileId(e.target.value)}
            >
              {driveFiles.map(f => (
                <option key={f.drive_file_id} value={f.drive_file_id}>
                  {f.drive_file_name || f.drive_file_id}
                </option>
              ))}
            </select>
          </div>
        )}

        {activeFile && (
          <SheetPicker
            fileId={activeFile.drive_file_id}
            mapping={activeFile.column_mapping ?? {}}
            categoryId={categoryId}
            initialKeyword={propertyCode ?? ''}
            canManage={canManage}
            onMapColumn={canManage && categoryId ? handleMapColumn : undefined}
            onSelectRow={handleSelectRow}
            frozenRows={activeFile.frozen_rows}
            frozenColumns={activeFile.frozen_columns}
            onSetFreezeColumns={canManage && categoryId ? handleSetFreezeColumns : undefined}
            onSetFreezeRows={canManage && categoryId ? handleSetFreezeRows : undefined}
          />
        )}
      </div>
    </Modal>
  )
}
