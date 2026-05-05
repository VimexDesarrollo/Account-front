'use client'

import React from 'react'
import { SheetPicker } from '@/app/estados/components/DriveRowPickerModal'
import type { LineForm } from '@/app/estados/types'

export type DriveSheetBrowserProps = {
  fileId: string
  mapping: Record<string, string>
  keyword: string
  onSelectRow: (values: Partial<LineForm>) => void
}

export function DriveSheetBrowser({ fileId, mapping, keyword, onSelectRow }: DriveSheetBrowserProps) {
  return (
    <div className="flex-1 overflow-hidden">
      <SheetPicker
        fileId={fileId}
        mapping={mapping}
        initialKeyword={keyword}
        keyword={keyword}
        onSelectRow={onSelectRow}
      />
    </div>
  )
}
