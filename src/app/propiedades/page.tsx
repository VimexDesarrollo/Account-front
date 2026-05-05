'use client'

import { useEffect, useState } from 'react'
import { Building2, FileDown, Plus, Upload } from 'lucide-react'
import { useSearchParams } from 'next/navigation'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import apiClient from '@/lib/api'
import { spreadsheetsApi } from '@/lib/services'

import type { DrawerMode, OwnerOption, Property, PropertyForm } from './types'
import { EMPTY_FORM, PAGE_SIZE } from './constants'
import { exportToExcel, formFromProperty } from './utils'
import { FilterBar } from './components/FilterBar'
import { ImportPanel } from './components/ImportPanel'
import { PropertyDrawer } from './components/PropertyDrawer'
import { PropertyTable } from './components/PropertyTable'

export default function PropiedadesPage() {
  const queryClient = useQueryClient()
  const searchParams = useSearchParams()

  // Filters + pagination
  const [search, setSearch] = useState('')
  const [filterCompany, setFilterCompany] = useState('')
  const [filterStatus, setFilterStatus] = useState('')
  const [filterLang, setFilterLang] = useState('')
  const [page, setPage] = useState(1)

  // Import
  const [showImport, setShowImport] = useState(false)
  const [importFileId, setImportFileId] = useState('')
  const [importCompany, setImportCompany] = useState<'vimex' | 'stella'>('vimex')

  // Drawer
  const [drawerMode, setDrawerMode] = useState<DrawerMode>(null)
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null)
  const [form, setForm] = useState<PropertyForm>(EMPTY_FORM)
  const [formError, setFormError] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)

  // ── Queries ──────────────────────────────────────────────────────────────────

  const { data: properties = [], isLoading } = useQuery<Property[]>({
    queryKey: ['properties'],
    queryFn: () => apiClient.get('/properties/').then(r => r.data),
  })

  // Auto-open drawer when arriving from ?id=
  useEffect(() => {
    const id = searchParams.get('id')
    if (!id || properties.length === 0) return
    const prop = properties.find(p => p.id === Number(id))
    if (prop) {
      setSelectedProperty(prop)
      setDrawerMode('view')
    }
  }, [searchParams, properties])

  const { data: owners = [] } = useQuery<OwnerOption[]>({
    queryKey: ['owners-select'],
    queryFn: () => apiClient.get('/owners/').then(r =>
      r.data.map((o: any) => ({ id: o.id, name: o.name, language: o.language }))
    ),
  })

  const { data: driveFiles = [] } = useQuery({
    queryKey: ['spreadsheets'],
    queryFn: () => spreadsheetsApi.list(),
  })

  // ── Mutations ────────────────────────────────────────────────────────────────

  const importMutation = useMutation({
    mutationFn: (payload: { file_id: string; company: string }) =>
      apiClient.post('/properties/import/', payload).then(r => r.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['properties'] })
      setShowImport(false)
      setImportFileId('')
    },
  })

  const saveMutation = useMutation({
    mutationFn: async (data: PropertyForm) => {
      const payload = { ...data, owner: data.owner || null }
      if (drawerMode === 'create') return apiClient.post('/properties/', payload).then(r => r.data)
      return apiClient.patch(`/properties/${selectedProperty!.id}/`, payload).then(r => r.data)
    },
    onSuccess: (prop: Property) => {
      queryClient.invalidateQueries({ queryKey: ['properties'] })
      setSelectedProperty(prop)
      setDrawerMode('view')
      setFormError('')
    },
    onError: (err: any) => {
      const d = err?.response?.data
      setFormError(d?.name?.[0] ?? d?.detail ?? 'Error al guardar.')
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id: number) => apiClient.delete(`/properties/${id}/`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['properties'] })
      closeDrawer()
    },
  })

  // ── Drawer actions ───────────────────────────────────────────────────────────

  const closeDrawer = () => {
    setDrawerMode(null)
    setSelectedProperty(null)
    setFormError('')
    setConfirmDelete(false)
  }

  const openCreate = () => {
    setForm(EMPTY_FORM)
    setSelectedProperty(null)
    setDrawerMode('create')
    setFormError('')
    setConfirmDelete(false)
  }

  const handleRowClick = (p: Property) => {
    if (selectedProperty?.id === p.id && drawerMode === 'view') return closeDrawer()
    setSelectedProperty(p)
    setDrawerMode('view')
    setFormError('')
    setConfirmDelete(false)
  }

  const handleEdit = () => {
    if (!selectedProperty) return
    setForm(formFromProperty(selectedProperty))
    setDrawerMode('edit')
    setFormError('')
    setConfirmDelete(false)
  }

  const handleCancelEdit = () =>
    drawerMode === 'edit' ? setDrawerMode('view') : closeDrawer()

  const setField = <K extends keyof PropertyForm>(key: K, value: PropertyForm[K]) =>
    setForm(f => ({ ...f, [key]: value }))

  // ── Filtering ────────────────────────────────────────────────────────────────

  const COMPANY_LABELS: Record<string, string> = { vimex: 'Vimex', stella: 'Stella' }
  const q  = search.trim().toLowerCase()
  const fc = filterCompany.trim().toLowerCase()
  const fs = filterStatus.trim().toLowerCase()
  const fl = filterLang.trim().toLowerCase()

  const filtered = properties.filter(p => {
    if (q && !(
      p.name.toLowerCase().includes(q) ||
      p.property_id.toLowerCase().includes(q) ||
      p.nom_code.toLowerCase().includes(q) ||
      p.reservation_code.toLowerCase().includes(q) ||
      p.city.toLowerCase().includes(q) ||
      (p.owner_name ?? '').toLowerCase().includes(q)
    )) return false
    if (fc && !p.company.toLowerCase().includes(fc) && !COMPANY_LABELS[p.company].toLowerCase().includes(fc)) return false
    if (fs && !(p.is_active ? 'activa' : 'inactiva').includes(fs)) return false
    if (fl) {
      const lang = (p.owner_language ?? '').toLowerCase()
      if (!lang.includes(fl) && !(lang === 'es' ? 'español' : 'inglés').includes(fl)) return false
    }
    return true
  })

  const hasFilters = Boolean(q || fc || fs || fl)
  const totalPages = Math.ceil(filtered.length / PAGE_SIZE)
  const paginated  = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const handleFilterChange = (field: 'search' | 'filterCompany' | 'filterStatus' | 'filterLang', value: string) => {
    const map = { search: setSearch, filterCompany: setFilterCompany, filterStatus: setFilterStatus, filterLang: setFilterLang }
    map[field](value)
    setPage(1)
  }

  const resetFilters = () => {
    setSearch(''); setFilterCompany(''); setFilterStatus(''); setFilterLang(''); setPage(1)
  }

  // ── Render ───────────────────────────────────────────────────────────────────

  return (
    <div id="propiedades-page" className="flex flex-col flex-1 overflow-hidden bg-slate-950 relative">

      {/* Header */}
      <div id="propiedades-header" className="flex-shrink-0 bg-slate-900 border-b border-slate-800 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-primary-700/30 flex items-center justify-center">
              <Building2 className="w-4 h-4 text-primary-400" />
            </div>
            <div>
              <h1 className="text-base font-semibold text-slate-100">Propiedades</h1>
              <p className="text-xs text-slate-400">
                {hasFilters ? `${filtered.length} de ${properties.length}` : properties.length}{' '}
                propiedad{properties.length !== 1 ? 'es' : ''} registrada{properties.length !== 1 ? 's' : ''}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={openCreate}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary-700 hover:bg-primary-600 text-white text-xs font-medium transition-colors"
            >
              <Plus className="w-3.5 h-3.5" /> Nueva
            </button>
            <button onClick={() => exportToExcel(hasFilters ? filtered : properties, hasFilters)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 text-xs font-medium transition-colors"
            >
              <FileDown className="w-3.5 h-3.5" />
              {hasFilters ? `Exportar (${filtered.length})` : 'Exportar'}
            </button>
            <button onClick={() => setShowImport(v => !v)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 text-xs font-medium transition-colors"
            >
              <Upload className="w-3.5 h-3.5" /> Importar
            </button>
          </div>
        </div>

        <FilterBar
          search={search} filterCompany={filterCompany}
          filterStatus={filterStatus} filterLang={filterLang}
          hasFilters={hasFilters}
          onChange={handleFilterChange}
          onReset={resetFilters}
        />

        {showImport && (
          <ImportPanel
            driveFiles={driveFiles}
            fileId={importFileId}
            company={importCompany}
            isPending={importMutation.isPending}
            isSuccess={importMutation.isSuccess}
            isError={importMutation.isError}
            result={importMutation.data}
            errorMessage={(importMutation.error as any)?.response?.data?.detail}
            onFileChange={setImportFileId}
            onCompanyChange={setImportCompany}
            onImport={() => importMutation.mutate({ file_id: importFileId, company: importCompany })}
          />
        )}
      </div>

      {/* Table */}
      <div id="propiedades-lista" className="flex-1 overflow-y-auto p-6">
        <PropertyTable
          isLoading={isLoading}
          paginated={paginated}
          allCount={properties.length}
          filteredCount={filtered.length}
          selectedId={selectedProperty?.id ?? null}
          page={page}
          totalPages={totalPages}
          onRowClick={handleRowClick}
          onPageChange={setPage}
        />
      </div>

      {/* Drawer */}
      <PropertyDrawer
        mode={drawerMode}
        property={selectedProperty}
        form={form}
        owners={owners}
        formError={formError}
        confirmDelete={confirmDelete}
        isSaving={saveMutation.isPending}
        isDeleting={deleteMutation.isPending}
        onClose={closeDrawer}
        onEdit={handleEdit}
        onCancelEdit={handleCancelEdit}
        onFieldChange={setField}
        onSave={() => saveMutation.mutate(form)}
        onRequestDelete={() => setConfirmDelete(true)}
        onConfirmDelete={() => deleteMutation.mutate(selectedProperty!.id)}
        onCancelDelete={() => setConfirmDelete(false)}
      />
    </div>
  )
}
