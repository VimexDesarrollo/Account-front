'use client'

import React from 'react'
import { SearchControlsBar } from './SearchControlsBar'
import { DriveSheetBrowser } from './DriveSheetBrowser'
import type { CategoryDriveFile, LineForm } from '@/app/estados/types'

export type AddStatementSearchStepProps = {
  keyword: string
  selectedFileId: string | null
  driveFiles: CategoryDriveFile[]
  onKeywordChange: (kw: string) => void
  onFileChange: (fileId: string) => void
  onContinue: () => void
  onRowSelect: (values: Partial<LineForm>) => void
}

export function AddStatementSearchStep({
  keyword,
  selectedFileId,
  driveFiles,
  onKeywordChange,
  onFileChange,
  onContinue,
  onRowSelect,
}: AddStatementSearchStepProps) {
  const activeFileId = selectedFileId ?? driveFiles[0]?.drive_file_id ?? null
  const activeFile = driveFiles.find((f) => f.drive_file_id === activeFileId) ?? driveFiles[0]

  return (
    <>
      <SearchControlsBar
        driveFiles={driveFiles.map((f) => ({
          id: f.drive_file_id,
          name: f.drive_file_name || f.drive_file_id,
        }))}
        selectedFileId={selectedFileId}
        keyword={keyword}
        onFileChange={onFileChange}
        onKeywordChange={onKeywordChange}
        onContinue={onContinue}
      />

      {activeFileId && activeFile && (
        <DriveSheetBrowser
          fileId={activeFileId}
          mapping={activeFile.column_mapping ?? {}}
          keyword={keyword}
          onSelectRow={onRowSelect}
        />
      )}
    </>
  )
}
