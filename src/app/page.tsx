'use client'

import React, { useState, useEffect, useMemo } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import Link from 'next/link'
import { Header } from '@/components/Header'
import { SearchBar } from '@/components/SearchBar'
import { FilesList } from '@/components/FilesList'
import { ResultsPanel } from '@/components/ResultsPanel'
import { AddToStatementModal } from '@/components/AddToStatementModal'
import { useSpreadsheets, useCurrentUser } from '@/lib/hooks'
import { spreadsheetsApi } from '@/lib/services'
import apiClient from '@/lib/api'
import type { ExpenseCategory, FileCrossReference } from '@/app/estados/types'

// ---------------------------------------------------------------------------
// Skeleton components
// ---------------------------------------------------------------------------

function SkeletonPulse({ className = '' }: { className?: string }) {
  return (
    <div className={`animate-pulse rounded bg-slate-800 ${className}`} />
  )
}

function HeaderSkeleton() {
  return (
    <header className="sticky top-0 z-40 bg-slate-950 border-b border-slate-800">
      <div className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <SkeletonPulse className="w-10 h-10 rounded-lg" />
            <SkeletonPulse className="w-24 h-5 hidden sm:block" />
            <SkeletonPulse className="w-48 h-5 hidden sm:block ml-2" />
          </div>
          <SkeletonPulse className="w-28 h-9 rounded-lg" />
        </div>
      </div>
    </header>
  )
}

function SearchBarSkeleton() {
  return (
    <div className="flex-shrink-0 bg-slate-900 border-b border-slate-800">
      <div className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="max-w-4xl space-y-3">
          <SkeletonPulse className="w-48 h-4" />
          <SkeletonPulse className="w-full h-14 rounded-2xl" />
          <div className="flex gap-2 pt-1">
            <SkeletonPulse className="w-20 h-7 rounded-full" />
            <SkeletonPulse className="w-24 h-7 rounded-full" />
            <SkeletonPulse className="w-16 h-7 rounded-full" />
          </div>
        </div>
      </div>
    </div>
  )
}

function FilesListSkeleton() {
  return (
    <div className="w-full md:w-80 flex-shrink-0 bg-slate-950 border-r border-slate-800 flex flex-col">
      {/* Header */}
      <div className="px-4 py-4 border-b border-slate-800 space-y-2">
        <SkeletonPulse className="w-32 h-4" />
        <SkeletonPulse className="w-20 h-3" />
      </div>
      {/* File cards */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {[...Array(6)].map((_, i) => (
          <div
            key={i}
            className="rounded-xl border border-slate-800 bg-slate-900/60 p-3 space-y-2"
          >
            <div className="flex items-start justify-between gap-2">
              <SkeletonPulse className="w-4 h-4 rounded mt-0.5 flex-shrink-0" />
              <div className="flex-1 space-y-1.5">
                <SkeletonPulse className="w-full h-3.5" />
                <SkeletonPulse className="w-3/4 h-3" />
              </div>
              <SkeletonPulse className="w-6 h-6 rounded-lg flex-shrink-0" />
            </div>
            <div className="flex items-center gap-2 pt-1">
              <SkeletonPulse className="w-14 h-5 rounded-full" />
              <SkeletonPulse className="w-16 h-5 rounded-full" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function ResultsPanelSkeleton() {
  return (
    <div className="flex-1 overflow-hidden flex flex-col bg-slate-950">
      {/* Panel header */}
      <div className="flex-shrink-0 border-b border-slate-800 bg-slate-900/50 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="space-y-1.5">
            <SkeletonPulse className="w-48 h-5" />
            <SkeletonPulse className="w-32 h-3.5" />
          </div>
          <div className="flex items-center gap-3">
            <SkeletonPulse className="w-28 h-8 rounded-xl" />
            <SkeletonPulse className="w-28 h-8 rounded-xl" />
          </div>
        </div>
      </div>
      {/* Table header */}
      <div className="flex-shrink-0 border-b border-slate-800 bg-slate-900/30 px-6 py-3">
        <div className="flex gap-6">
          {[...Array(4)].map((_, i) => (
            <SkeletonPulse key={i} className="h-3 flex-1" />
          ))}
        </div>
      </div>
      {/* Table rows */}
      <div className="flex-1 overflow-y-auto px-6 py-3 space-y-2">
        {[...Array(8)].map((_, i) => (
          <div key={i} className="flex gap-6 items-center py-2 rounded-lg">
            {[...Array(4)].map((_, j) => (
              <SkeletonPulse
                key={j}
                className={`h-3.5 flex-1 ${i % 3 === 0 ? 'opacity-60' : ''}`}
              />
            ))}
          </div>
        ))}
      </div>
      {/* Footer summary */}
      <div className="flex-shrink-0 border-t border-slate-800 bg-slate-900/50 px-6 py-4">
        <div className="flex items-center justify-between">
          <SkeletonPulse className="w-40 h-4" />
          <SkeletonPulse className="w-24 h-6" />
        </div>
      </div>
    </div>
  )
}

function AppSkeleton() {
  return (
    <div className="flex flex-col flex-1 overflow-hidden bg-slate-950">
      <HeaderSkeleton />
      <SearchBarSkeleton />
      <div className="flex-1 flex overflow-hidden">
        <FilesListSkeleton />
        <ResultsPanelSkeleton />
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Sheet parsing helpers
// ---------------------------------------------------------------------------

function findHeaderRow(rows: string[][]): number {
  // Prefer the first row that contains exactly '#' in any cell
  for (let i = 0; i < Math.min(rows.length, 15); i++) {
    if (rows[i].some(cell => cell.trim() === '#')) return i
  }
  // Fallback: first row after the title (idx > 0) with 3+ non-empty cells
  for (let i = 1; i < Math.min(rows.length, 15); i++) {
    if (rows[i].filter(c => c.trim() !== '').length >= 3) return i
  }
  return 0
}

function extractSheetMetadata(rows: string[][]): Record<string, string> {
  const meta: Record<string, string> = {}
  for (const row of rows) {
    for (let i = 0; i < row.length - 1; i++) {
      const label = row[i]?.trim().toUpperCase()
      const value = row[i + 1]?.trim()
      if (!label || !value) continue
      if (label === 'MONTH') meta['Mes'] = value
      if (label.includes('EXCHANGE RATE')) meta['Tipo de cambio'] = value
    }
  }
  return meta
}

// ---------------------------------------------------------------------------
// Main page
// ---------------------------------------------------------------------------

export default function Home() {
  const [mounted, setMounted] = useState(false)
  useEffect(() => { setMounted(true) }, [])

  const [selectedFile, setSelectedFile] = useState<string | undefined>()
  const [nameQuery, setNameQuery] = useState('')
  const [debouncedName, setDebouncedName] = useState('')
  const [activeKeyword, setActiveKeyword] = useState('')
  const [pinnedIds, setPinnedIds] = useState<Set<string>>(() => {
    try {
      const saved = localStorage.getItem('vimex-pinned-ids')
      return saved ? new Set(JSON.parse(saved) as string[]) : new Set()
    } catch { return new Set() }
  })
  const [multiSearchResults, setMultiSearchResults] = useState<Map<string, { totalMatches: number }>>(new Map())
  const [multiFileData, setMultiFileData] = useState<{ fileId: string; fileName: string; sheets: Array<{ name: string; gid?: number; rows: string[][] }> }[]>([])
  const [isMultiSearching, setIsMultiSearching] = useState(false)
  const [addToStatementData, setAddToStatementData] = useState<Record<string, string> | null>(null)

  const togglePin = (fileId: string) => {
    setPinnedIds(prev => {
      const next = new Set(prev)
      if (next.has(fileId)) next.delete(fileId)
      else next.add(fileId)
      localStorage.setItem('vimex-pinned-ids', JSON.stringify([...next]))
      return next
    })
  }

  useEffect(() => {
    const t = setTimeout(() => setDebouncedName(nameQuery), 400)
    return () => clearTimeout(t)
  }, [nameQuery])

  const qc = useQueryClient()
  const { data: user, isLoading: userLoading, error: userError } = useCurrentUser()
  const { data: spreadsheets, isLoading: spreadsheetsLoading } = useSpreadsheets(debouncedName || undefined)

  const canManageCategories = user?.role === 'admin' || user?.role === 'superadmin'

  const { data: expenseCategories = [] } = useQuery<ExpenseCategory[]>({
    queryKey: ['expense-categories'],
    queryFn: () => apiClient.get('/expense-categories/').then(r => r.data),
    staleTime: 5 * 60_000,
    enabled: canManageCategories,
  })

  const linkedFileIds = useMemo(() => {
    const ids = new Set<string>()
    expenseCategories.forEach(cat => cat.drive_files.forEach(f => ids.add(f.drive_file_id)))
    return ids
  }, [expenseCategories])

  const linkedCategoryFile = useMemo(() => {
    for (const cat of expenseCategories) {
      const f = cat.drive_files.find(f => f.drive_file_id === selectedFile)
      if (f) return { categoryId: cat.id, file: f }
    }
    return null
  }, [expenseCategories, selectedFile])

  const linkedCategoryName = useMemo(
    () => expenseCategories.find(c => c.id === linkedCategoryFile?.categoryId)?.name ?? '',
    [expenseCategories, linkedCategoryFile],
  )

  const { data: crossRefs = [] } = useQuery<FileCrossReference[]>({
    queryKey: ['cross-refs', linkedCategoryFile?.file.id],
    queryFn: () =>
      apiClient.get('/cross-refs/', { params: { source_file: linkedCategoryFile!.file.id } }).then(r => r.data),
    enabled: !!linkedCategoryFile,
    staleTime: 5 * 60_000,
  })

  async function handleMapColumn(col: string, field: string | null) {
    if (!linkedCategoryFile) return
    const newMapping = { ...linkedCategoryFile.file.column_mapping }
    if (field === null) {
      delete newMapping[col]
    } else {
      newMapping[col] = field
    }
    await apiClient.patch(`/expense-categories/${linkedCategoryFile.categoryId}/files/`, {
      drive_file_id: linkedCategoryFile.file.drive_file_id,
      column_mapping: newMapping,
    })
    qc.invalidateQueries({ queryKey: ['expense-categories'] })
  }

  const linkToCategory = useMutation({
    mutationFn: ({ fileId, fileName, categoryId }: { fileId: string; fileName: string; categoryId: number }) =>
      apiClient.post(`/expense-categories/${categoryId}/files/`, {
        drive_file_id: fileId,
        drive_file_name: fileName,
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['expense-categories'] }),
  })

  // Step 2a — full file preview (always loaded when a file is selected)
  const { data: fileRowsData, isFetching: isLoadingRows } = useQuery({
    queryKey: ['file-rows', selectedFile],
    queryFn: async () => {
      const result = await spreadsheetsApi.rows(selectedFile!)
      const firstSheet = result.sheets[0]
      const headerRowIdx = findHeaderRow(firstSheet?.rows ?? [])
      const metadata = extractSheetMetadata((firstSheet?.rows ?? []).slice(0, headerRowIdx))
      if (!metadata['Mes'] && firstSheet?.name) metadata['Mes'] = firstSheet.name
      return { sheets: result.sheets, metadata }
    },
    enabled: !!selectedFile,
    staleTime: 5 * 60_000,
  })

  const hasPins = pinnedIds.size > 0

  // Multi-file search handler (used when pins are active)
  const handleKeywordSearch = async (keyword: string) => {
    setActiveKeyword(keyword)
    if (!keyword) { setMultiFileData([]); setMultiSearchResults(new Map()); return }
    if (!hasPins) return
    setIsMultiSearching(true)
    try {
      const pinnedFiles = (spreadsheets ?? []).filter(s => pinnedIds.has(s.id))
      const loaded = await Promise.all(pinnedFiles.map(async (file) => {
        try {
          const data = await qc.fetchQuery({
            queryKey: ['file-rows', file.id],
            queryFn: async () => {
              const result = await spreadsheetsApi.rows(file.id)
              const firstSheet = result.sheets[0]
              const headerRowIdx = findHeaderRow(firstSheet?.rows ?? [])
              const metadata = extractSheetMetadata((firstSheet?.rows ?? []).slice(0, headerRowIdx))
              if (!metadata['Mes'] && firstSheet?.name) metadata['Mes'] = firstSheet.name
              return { sheets: result.sheets, metadata }
            },
            staleTime: 5 * 60_000,
          })
          const kw = keyword.trim().toLowerCase()
          const totalMatches = data.sheets.reduce((n: number, sheet: { rows: string[][] }) =>
            n + sheet.rows.filter((row: string[]) => row.some(cell => cell.toLowerCase().includes(kw))).length, 0)
          return { fileId: file.id, fileName: file.name, sheets: data.sheets, totalMatches }
        } catch { return null }
      }))
      const valid = loaded.filter(Boolean) as { fileId: string; fileName: string; sheets: { name: string; gid?: number; rows: string[][] }[]; totalMatches: number }[]
      const newResults = new Map<string, { totalMatches: number }>()
      valid.forEach(r => newResults.set(r.fileId, { totalMatches: r.totalMatches }))
      setMultiSearchResults(newResults)
      setMultiFileData(valid.filter(r => r.totalMatches > 0))
    } finally {
      setIsMultiSearching(false)
    }
  }

  const isLoadingPanel = !fileRowsData && isLoadingRows

  const files = (spreadsheets ?? []).map(sheet => {
    let coincidences = 0
    if (activeKeyword && hasPins) {
      coincidences = multiSearchResults.get(sheet.id)?.totalMatches ?? 0
    }
    return {
      ...sheet,
      category: sheet.name.includes('Ingresos') ? 'Ingresos' : 'Egresos',
      month: '',
      fileCount: 1,
      url: sheet.webViewLink || '',
      coincidences,
    }
  })

  const selectedFileData = files.find(f => f.id === selectedFile)

  if (!mounted) return <AppSkeleton />
  if (userLoading) return <AppSkeleton />

  if (userError) {
    return (
      <div className="h-screen flex items-center justify-center bg-slate-950">
        <div className="max-w-lg text-center text-white">
          <h1 className="text-2xl font-bold mb-4">Sesion no validada</h1>
          <p className="text-slate-400 mb-3">El token guardado no fue aceptado por el servidor.</p>
          <p className="text-sm text-slate-500 mb-6">
            {String((userError as any)?.response?.data?.detail || (userError as Error)?.message || 'Error desconocido')}
          </p>
          <button
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg"
            onClick={() => {
              localStorage.removeItem('auth_token')
              localStorage.removeItem('refresh_token')
              window.location.href = '/login'
            }}
          >
            Volver al login
          </button>
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="h-screen flex items-center justify-center bg-slate-950">
        <div className="text-center text-white">
          <div className="w-16 h-16 bg-primary-700/30 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <span className="text-3xl font-bold text-primary-300">V</span>
          </div>
          <h1 className="text-2xl font-bold mb-3">Acceso requerido</h1>
          <p className="text-slate-400 mb-6 max-w-sm">
            Inicia sesión con tu cuenta de Google Workspace para acceder al panel.
          </p>
          <Link href="/login" className="inline-block bg-primary-600 hover:bg-primary-500 text-white px-8 py-3 rounded-xl font-medium transition-colors">
            Iniciar sesión
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col flex-1 overflow-hidden bg-slate-950">
      <Header user={user} pageTitle="Búsqueda de archivos" />

      <div className="flex-shrink-0 bg-slate-900 border-b border-slate-800 shadow-sm-dark">
        <div className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="max-w-4xl">
            <SearchBar
              onChange={(q) => { setNameQuery(q); if (!q) setSelectedFile(undefined) }}
              placeholder="Filtrar archivos por nombre..."
              isLoading={spreadsheetsLoading}
            />
          </div>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        <div className="w-full md:w-80 flex-shrink-0 bg-slate-950 border-r border-slate-800 overflow-hidden">
          <FilesList
            files={files}
            selectedId={selectedFile}
            onSelect={(id) => { setSelectedFile(id); setMultiFileData([]) }}
            onOpenInDrive={(file) => window.open(file.url || file.webViewLink)}
            isLoading={spreadsheetsLoading}
            totalMatches={hasPins && activeKeyword ? [...multiSearchResults.values()].reduce((s, r) => s + r.totalMatches, 0) : 0}
            totalFiles={files.length}
            categories={expenseCategories}
            linkedFileIds={linkedFileIds}
            canManageCategories={canManageCategories}
            onLinkToCategory={(fileId, fileName, categoryId) =>
              linkToCategory.mutate({ fileId, fileName, categoryId })
            }
            pinnedIds={pinnedIds}
            onTogglePin={togglePin}
          />
        </div>

        <div className="flex-1 overflow-hidden">
          <ResultsPanel
            sheetName={multiFileData.length > 0 ? undefined : selectedFileData?.name}
            isLoading={isLoadingPanel || isMultiSearching}
            onKeywordSearch={handleKeywordSearch}
            keywordQuery={activeKeyword}
            metadata={fileRowsData?.metadata ?? {}}
            rawSheets={fileRowsData?.sheets}
            columnMapping={linkedCategoryFile?.file.column_mapping}
            onMapColumn={canManageCategories ? handleMapColumn : undefined}
            canManage={canManageCategories}
            crossRefs={crossRefs}
            expenseCategories={expenseCategories}
            onSearchValue={handleKeywordSearch}
            hasPins={hasPins}
            multiFileData={multiFileData.length > 0 ? multiFileData : undefined}
            onAddRowToStatement={(values) =>
              setAddToStatementData({ ...values, category: values.category || linkedCategoryName })
            }
          />
        </div>
      </div>

      {addToStatementData && (
        <AddToStatementModal
          mappedValues={addToStatementData}
          onClose={() => setAddToStatementData(null)}
        />
      )}
    </div>
  )
}
