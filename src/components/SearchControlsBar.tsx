'use client'

import React from 'react'
import { Search, X } from 'lucide-react'

export type SearchControlsBarProps = {
  driveFiles: { id: string; name: string }[]
  selectedFileId: string | null
  keyword: string
  onFileChange: (fileId: string) => void
  onKeywordChange: (kw: string) => void
  onContinue: () => void
}

export function SearchControlsBar({
  driveFiles,
  selectedFileId,
  keyword,
  onFileChange,
  onKeywordChange,
  onContinue,
}: SearchControlsBarProps) {
  return (
    <div className="bg-slate-800 border-b border-slate-700 px-3 py-2 flex-shrink-0 flex items-center gap-2">
      <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider flex-shrink-0 whitespace-nowrap">
        Paso 1
      </span>

      <select
        className="flex-shrink-0 w-40 bg-slate-900 border border-slate-700 rounded px-2 py-1 text-xs text-slate-200 focus:outline-none focus:border-primary-600"
        value={selectedFileId ?? ''}
        onChange={(e) => onFileChange(e.target.value)}
      >
        <option value="">Selecciona archivo</option>
        {driveFiles.map((f) => (
          <option key={f.id} value={f.id}>
            {f.name}
          </option>
        ))}
      </select>

      <div className="relative flex-1 min-w-0">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500 pointer-events-none" />
        <input
          type="text"
          placeholder="Buscar en archivo…"
          value={keyword}
          onChange={(e) => onKeywordChange(e.target.value)}
          className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-1 pl-8 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-primary-600"
          autoComplete="off"
        />
        {keyword && (
          <button
            onClick={() => onKeywordChange('')}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 hover:bg-slate-700 rounded transition-colors"
          >
            <X className="w-3 h-3 text-slate-400" />
          </button>
        )}
      </div>

      <button
        onClick={onContinue}
        className="flex-shrink-0 px-3 py-1 rounded text-xs font-medium bg-primary-700 hover:bg-primary-600 text-white transition-colors whitespace-nowrap"
      >
        Continuar
      </button>
    </div>
  )
}
