'use client'

import React, { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Check, ChevronRight, Cloud, FileText, Pin, Tag } from 'lucide-react'
import type { GoogleSheet } from '@/types'
import type { ExpenseCategory } from '@/app/estados/types'
import clsx from 'clsx'

interface FilesListProps {
  files: GoogleSheet[]
  selectedId?: string
  onSelect: (fileId: string) => void
  onOpenInDrive?: (file: GoogleSheet) => void
  isLoading?: boolean
  totalMatches?: number
  totalFiles?: number
  categories?: ExpenseCategory[]
  linkedFileIds?: Set<string>
  canManageCategories?: boolean
  onLinkToCategory?: (fileId: string, fileName: string, categoryId: number) => void
  pinnedIds?: Set<string>
  onTogglePin?: (fileId: string) => void
}

// ── CategoryLinkButton ────────────────────────────────────────────────────────

interface CategoryLinkButtonProps {
  fileId: string
  fileName: string
  categories: ExpenseCategory[]
  linkedFileIds: Set<string>
  onLink: (fileId: string, fileName: string, categoryId: number) => void
}

function CategoryLinkButton({ fileId, fileName, categories, linkedFileIds, onLink }: CategoryLinkButtonProps) {
  const [open, setOpen] = useState(false)
  const [menuStyle, setMenuStyle] = useState<React.CSSProperties>({})
  const buttonRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (!open && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect()
      const menuHeight = 240
      const spaceBelow = window.innerHeight - rect.bottom
      const showAbove = spaceBelow < menuHeight && rect.top > menuHeight

      setMenuStyle(
        showAbove
          ? { position: 'fixed', bottom: window.innerHeight - rect.top + 6, left: rect.left, zIndex: 9999 }
          : { position: 'fixed', top: rect.bottom + 6, left: rect.left, zIndex: 9999 },
      )
    }
    setOpen(v => !v)
  }

  useEffect(() => {
    if (!open) return
    function handleClick(e: MouseEvent) {
      if (
        !menuRef.current?.contains(e.target as Node) &&
        !buttonRef.current?.contains(e.target as Node)
      ) setOpen(false)
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [open])

  const alreadyLinked = (categoryId: number) => {
    const cat = categories.find(c => c.id === categoryId)
    return cat?.drive_files.some(f => f.drive_file_id === fileId) ?? false
  }

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={handleToggle}
        className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-800/60 px-3 py-2 text-xs font-semibold text-slate-300 hover:border-primary-500/60 hover:text-primary-200 transition-colors"
        title="Vincular a categoría de gasto"
      >
        <Tag className="w-3.5 h-3.5" />
        <span>Vincular</span>
      </button>

      {open && createPortal(
        <div
          ref={menuRef}
          style={menuStyle}
          onClick={e => e.stopPropagation()}
          className="w-52 rounded-xl border border-slate-700 bg-slate-950 shadow-2xl py-1 overflow-hidden"
        >
          <p className="px-3 py-1.5 text-[10px] uppercase tracking-wider text-slate-500 font-semibold border-b border-slate-800">
            Categoría de gasto
          </p>
          {categories.map(cat => {
            const linked = alreadyLinked(cat.id)
            return (
              <button
                key={cat.id}
                type="button"
                disabled={linked}
                onClick={() => { onLink(fileId, fileName, cat.id); setOpen(false) }}
                className={clsx(
                  'w-full text-left px-3 py-2 text-xs flex items-center justify-between gap-2 transition-colors',
                  linked
                    ? 'text-emerald-400 cursor-default'
                    : 'text-slate-300 hover:bg-slate-800',
                )}
              >
                <span>{cat.name}</span>
                {linked && <Check className="w-3.5 h-3.5 shrink-0" />}
              </button>
            )
          })}
        </div>,
        document.body,
      )}
    </>
  )
}

export const FilesList: React.FC<FilesListProps> = (props) => {
  const {
    files,
    selectedId,
    onSelect,
    onOpenInDrive,
    isLoading = false,
    totalMatches = 0,
    totalFiles = 0,
    categories,
    linkedFileIds = new Set(),
    canManageCategories = false,
    onLinkToCategory,
    pinnedIds = new Set(),
    onTogglePin,
  } = props

  const pinnedFiles = files.filter(f => pinnedIds.has(f.id))
  const unpinnedFiles = files.filter(f => !pinnedIds.has(f.id))

  const renderFile = (file: GoogleSheet, isPinned: boolean) => (
    <div
      key={file.id}
      role="button"
      tabIndex={0}
      onClick={() => onSelect(file.id)}
      className={clsx(
        'group relative w-full px-4 py-3 text-left transition-all cursor-pointer focus:outline-none',
        isPinned ? 'bg-amber-950/20 hover:bg-amber-950/30' : 'hover:bg-slate-900',
        selectedId === file.id && (isPinned
          ? 'bg-amber-900/30 border-l-4 border-l-amber-400'
          : 'bg-slate-800 border-l-4 border-l-primary-500'),
        isPinned && selectedId !== file.id && 'border-l-4 border-l-amber-600/50',
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5">
            {onTogglePin && (
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); onTogglePin(file.id) }}
                className={clsx(
                  'flex-shrink-0 p-0.5 rounded transition-colors',
                  isPinned
                    ? 'text-amber-400 hover:text-red-400'
                    : 'text-slate-600 hover:text-amber-400 opacity-0 group-hover:opacity-100',
                )}
                title={isPinned ? 'Quitar pin' : 'Fijar archivo'}
              >
                <Pin className={clsx('w-3.5 h-3.5', isPinned && 'fill-amber-400')} />
              </button>
            )}
            <h3 className={clsx(
              'font-medium text-sm truncate transition-colors',
              isPinned ? 'text-amber-100 group-hover:text-amber-50' : 'text-slate-100 group-hover:text-primary-300',
            )}>
              {file.name}
            </h3>
          </div>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-xs text-slate-400">{file.category}</span>
          </div>
        </div>
        <div className="flex-shrink-0 flex flex-col items-end gap-1">
          {isPinned ? (
            <span className={clsx(
              'text-xs font-bold font-mono px-2 py-0.5 rounded-full',
              (file.coincidences ?? 0) > 0
                ? 'bg-amber-500/20 text-amber-300'
                : 'bg-slate-800 text-slate-500',
            )}>
              {(file.coincidences ?? 0) > 0 ? file.coincidences : '—'}
            </span>
          ) : (
            (file.coincidences ?? 0) > 0 && (
              <div className="badge badge-primary">{file.coincidences}</div>
            )
          )}
          <ChevronRight className={clsx(
            'w-4 h-4 mt-0.5 transition-all',
            selectedId === file.id
              ? (isPinned ? 'text-amber-300 translate-x-0.5' : 'text-primary-300 translate-x-0.5')
              : 'text-slate-600',
          )} />
        </div>
      </div>

      <div
        className={clsx(
          'overflow-hidden transition-all duration-300 ease-out',
          selectedId === file.id ? 'max-h-40 opacity-100' : 'max-h-0 opacity-0',
          'group-hover:max-h-40 group-hover:opacity-100',
        )}
      >
        <div className="mt-3 rounded-xl border border-slate-800 bg-slate-900 p-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs uppercase tracking-wider text-slate-500">Acciones</p>
            <p className="text-sm text-slate-100 font-medium mt-1">Abrir en Drive</p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {onOpenInDrive && (
              <button
                onClick={(e) => { e.stopPropagation(); onOpenInDrive(file) }}
                title="Abrir en Google Drive"
                className="inline-flex items-center gap-2 rounded-full border border-slate-800 bg-primary-900/20 px-3 py-2 text-xs font-semibold text-primary-200 hover:bg-primary-900/40 transition-colors"
              >
                <Cloud className="w-4 h-4" /><span>Drive</span>
              </button>
            )}
            {canManageCategories && onLinkToCategory && categories && categories.length > 0 && (
              <CategoryLinkButton
                fileId={file.id}
                fileName={file.name}
                categories={categories}
                linkedFileIds={linkedFileIds}
                onLink={onLinkToCategory}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  )

  return (
    <aside className="h-full bg-slate-950 border-r border-slate-800 flex flex-col overflow-hidden">
      {/* Header */}
      <div className="flex-shrink-0 px-4 py-3 border-b border-slate-800">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-100">Archivos</h2>
          <span className="text-xs text-slate-500">
            {totalFiles} archivo{totalFiles !== 1 ? 's' : ''}
          </span>
        </div>
      </div>

      {/* Lista de archivos */}
      <div className="flex-1 overflow-y-auto scrollbar-thin">
        {isLoading ? (
          <div className="p-4 space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="animate-pulse">
                <div className="h-4 bg-slate-800 rounded w-3/4 mb-2" />
                <div className="h-3 bg-slate-800 rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : files.length === 0 ? (
          <div className="p-6 flex flex-col items-center justify-center text-center">
            <FileText className="w-12 h-12 text-slate-500 mb-3" />
            <p className="text-sm text-slate-400">No se encontraron archivos</p>
          </div>
        ) : (
          <>
            {/* Sección: archivos fijados */}
            {pinnedFiles.length > 0 && (
              <div>
                <div className="flex items-center justify-between px-4 py-2 bg-amber-950/30 border-b border-amber-900/40">
                  <div className="flex items-center gap-1.5">
                    <Pin className="w-3 h-3 fill-amber-400 text-amber-400" />
                    <span className="text-xs font-semibold text-amber-300 uppercase tracking-wider">
                      Fijados ({pinnedFiles.length})
                    </span>
                  </div>
                  {onTogglePin && (
                    <button
                      onClick={() => pinnedFiles.forEach(f => onTogglePin(f.id))}
                      className="text-[10px] text-amber-600 hover:text-amber-400 transition-colors"
                    >
                      Quitar todos
                    </button>
                  )}
                </div>
                <div className="divide-y divide-amber-900/20">
                  {pinnedFiles.map(f => renderFile(f, true))}
                </div>
                {unpinnedFiles.length > 0 && (
                  <div className="px-4 py-2 bg-slate-900/50 border-b border-slate-800">
                    <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                      Otros archivos
                    </span>
                  </div>
                )}
              </div>
            )}

            {/* Sección: archivos no fijados */}
            <div className="divide-y divide-slate-800">
              {unpinnedFiles.map(f => renderFile(f, false))}
            </div>
          </>
        )}
      </div>
    </aside>
  )
}
