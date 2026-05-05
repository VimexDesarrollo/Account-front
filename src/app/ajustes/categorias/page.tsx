'use client'

import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { FileText, Link2, Search, Tag, Trash2, X } from 'lucide-react'

import apiClient from '@/lib/api'
import { spreadsheetsApi, type Spreadsheet } from '@/lib/services'
import type { ExpenseCategory } from '@/app/estados/types'

async function fetchCategories(): Promise<ExpenseCategory[]> {
  const res = await apiClient.get('/expense-categories/')
  return res.data
}

export default function CategoriasPage() {
  const qc = useQueryClient()

  const { data: categories = [], isLoading } = useQuery<ExpenseCategory[]>({
    queryKey: ['expense-categories'],
    queryFn: fetchCategories,
  })

  const [activeCategoryId, setActiveCategoryId] = useState<number | null>(null)
  const [fileSearch, setFileSearch] = useState('')
  const [showFilePicker, setShowFilePicker] = useState(false)

  const activeCategory = categories.find((c) => c.id === activeCategoryId) ?? null

  const { data: driveFiles = [], isFetching: searchingFiles } = useQuery<Spreadsheet[]>({
    queryKey: ['drive-files', fileSearch],
    queryFn: () => spreadsheetsApi.list(fileSearch || undefined),
    enabled: showFilePicker,
    staleTime: 30_000,
  })

  const linkFile = useMutation({
    mutationFn: ({ categoryId, fileId, fileName }: { categoryId: number; fileId: string; fileName: string }) =>
      apiClient.post(`/expense-categories/${categoryId}/files/`, {
        drive_file_id: fileId,
        drive_file_name: fileName,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['expense-categories'] })
      setShowFilePicker(false)
      setFileSearch('')
    },
  })

  const unlinkFile = useMutation({
    mutationFn: ({ categoryId, fileId }: { categoryId: number; fileId: string }) =>
      apiClient.delete(`/expense-categories/${categoryId}/files/`, {
        data: { drive_file_id: fileId },
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['expense-categories'] }),
  })

  const linkedIds = new Set(activeCategory?.drive_files.map((f) => f.drive_file_id) ?? [])

  return (
    <div className="flex flex-col h-full bg-slate-950 text-slate-100 p-6 gap-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-100 flex items-center gap-2">
          <Tag className="w-5 h-5 text-primary-400" />
          Categorías de gasto
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Vincula archivos de Drive a cada categoría para habilitar el auto-llenado.
        </p>
      </div>

      {isLoading ? (
        <p className="text-sm text-slate-500">Cargando categorías…</p>
      ) : (
        <div className="flex gap-6 flex-1 min-h-0">
          {/* Category list */}
          <div className="w-64 shrink-0 space-y-1">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => {
                  setActiveCategoryId(cat.id)
                  setShowFilePicker(false)
                  setFileSearch('')
                }}
                className={[
                  'w-full text-left px-3 py-2.5 rounded-xl text-sm transition-colors flex items-center justify-between gap-2',
                  activeCategoryId === cat.id
                    ? 'bg-primary-900/30 text-primary-200 border border-primary-700/40'
                    : 'text-slate-300 hover:bg-slate-800/60 border border-transparent',
                ].join(' ')}
              >
                <span>{cat.name}</span>
                {cat.drive_files.length > 0 && (
                  <span className="text-[10px] bg-emerald-900/40 text-emerald-400 border border-emerald-700/30 rounded px-1.5 py-0.5">
                    {cat.drive_files.length}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Detail panel */}
          {activeCategory ? (
            <div className="flex-1 min-w-0 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-medium text-slate-100">{activeCategory.name}</h2>
                <button
                  onClick={() => setShowFilePicker((v) => !v)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary-700 hover:bg-primary-600 text-white text-xs font-medium transition-colors"
                >
                  <Link2 className="w-3.5 h-3.5" />
                  Vincular archivo
                </button>
              </div>

              {/* Linked files */}
              {activeCategory.drive_files.length === 0 ? (
                <p className="text-sm text-slate-500">Sin archivos vinculados.</p>
              ) : (
                <div className="space-y-2">
                  {activeCategory.drive_files.map((file) => (
                    <div
                      key={file.id}
                      className="flex items-center justify-between gap-3 bg-slate-900 border border-slate-800 rounded-xl px-4 py-3"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <FileText className="w-4 h-4 text-slate-500 shrink-0" />
                        <span className="text-sm text-slate-200 truncate">
                          {file.drive_file_name || file.drive_file_id}
                        </span>
                      </div>
                      <button
                        onClick={() => unlinkFile.mutate({ categoryId: activeCategory.id, fileId: file.drive_file_id })}
                        disabled={unlinkFile.isPending}
                        className="text-slate-600 hover:text-red-400 transition-colors disabled:opacity-40 shrink-0"
                        title="Desvincular"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* File picker */}
              {showFilePicker && (
                <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">
                      Buscar en Drive
                    </p>
                    <button onClick={() => setShowFilePicker(false)}>
                      <X className="w-4 h-4 text-slate-500 hover:text-slate-300" />
                    </button>
                  </div>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input
                      type="text"
                      placeholder="Nombre del archivo…"
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl pl-9 pr-3 py-2 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-primary-600"
                      value={fileSearch}
                      onChange={(e) => setFileSearch(e.target.value)}
                    />
                  </div>
                  <div className="max-h-48 overflow-y-auto space-y-1">
                    {searchingFiles ? (
                      <p className="text-xs text-slate-500 text-center py-3">Buscando…</p>
                    ) : driveFiles.length === 0 ? (
                      <p className="text-xs text-slate-500 text-center py-3">Sin resultados.</p>
                    ) : (
                      driveFiles.map((file) => {
                        const already = linkedIds.has(file.id)
                        return (
                          <button
                            key={file.id}
                            disabled={already || linkFile.isPending}
                            onClick={() =>
                              linkFile.mutate({
                                categoryId: activeCategory.id,
                                fileId: file.id,
                                fileName: file.name,
                              })
                            }
                            className={[
                              'w-full text-left px-3 py-2 rounded-lg text-xs transition-colors flex items-center justify-between gap-2',
                              already
                                ? 'text-slate-600 cursor-default'
                                : 'text-slate-300 hover:bg-slate-800',
                            ].join(' ')}
                          >
                            <span className="truncate">{file.name}</span>
                            {already && (
                              <span className="text-[10px] text-emerald-500 shrink-0">vinculado</span>
                            )}
                          </button>
                        )
                      })
                    )}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <p className="text-sm text-slate-600">Selecciona una categoría para gestionar sus archivos.</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
