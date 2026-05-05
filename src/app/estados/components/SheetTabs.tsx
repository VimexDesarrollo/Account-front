'use client'

import { useState } from 'react'
import { Search, X } from 'lucide-react'

export type SheetTabsProps = {
  visibleSheets: { name: string }[]
  activeSheetName: string | null
  matchCounts: Record<string, number>
  hasTerms: boolean
  isSearchLoading: boolean
  onSheetChange: (name: string) => void
}

export function SheetTabs({
  visibleSheets,
  activeSheetName,
  matchCounts,
  hasTerms,
  isSearchLoading,
  onSheetChange,
}: SheetTabsProps) {
  const [sheetFilter, setSheetFilter] = useState('')
  const [sheetSearchOpen, setSheetSearchOpen] = useState(false)

  const filtered = sheetFilter.trim()
    ? visibleSheets.filter(s => s.name.toLowerCase().includes(sheetFilter.toLowerCase()))
    : visibleSheets

  function closeSearch() {
    setSheetSearchOpen(false)
    setSheetFilter('')
  }

  return (
    <div className="flex items-center gap-1 mb-3 flex-shrink-0">
      {/* Lupa / inline search — only when there are more than 3 visible sheets */}
      {visibleSheets.length > 3 && (
        sheetSearchOpen ? (
          <div className="flex items-center gap-1 flex-shrink-0 bg-slate-800 border border-slate-700 rounded-lg px-2 py-1">
            <Search className="w-3 h-3 text-slate-500 flex-shrink-0" />
            <input
              type="text"
              placeholder="Filtrar…"
              value={sheetFilter}
              onChange={e => setSheetFilter(e.target.value)}
              className="w-24 bg-transparent text-xs text-slate-200 placeholder-slate-500 focus:outline-none"
              autoFocus
            />
            <button onClick={closeSearch} className="text-slate-500 hover:text-slate-300 transition-colors">
              <X className="w-3 h-3" />
            </button>
          </div>
        ) : (
          <button
            onClick={() => setSheetSearchOpen(true)}
            className="flex-shrink-0 p-1.5 rounded-lg text-slate-500 hover:text-slate-200 hover:bg-slate-800 transition-colors"
            title="Filtrar hojas"
          >
            <Search className="w-3.5 h-3.5" />
          </button>
        )
      )}

      {/* Sheet tabs — scrollable, fill remaining space */}
      <div className="flex gap-0.5 overflow-x-auto flex-1 min-w-0">
        {filtered.map(s => (
          <button
            key={s.name}
            onClick={() => onSheetChange(s.name)}
            className={[
              'flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-t border whitespace-nowrap transition-colors',
              s.name === activeSheetName
                ? 'bg-slate-700 border-slate-600 text-slate-100'
                : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-slate-200',
            ].join(' ')}
          >
            {s.name}
            {hasTerms && (
              <span className="inline-flex items-center justify-center rounded-full bg-primary-700 text-primary-100 px-1.5 py-px text-[10px] font-semibold leading-none">
                {matchCounts[s.name] ?? 0}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Spinner shown while backend search is in flight */}
      {isSearchLoading && (
        <span className="flex-shrink-0 w-3.5 h-3.5 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
      )}
    </div>
  )
}
