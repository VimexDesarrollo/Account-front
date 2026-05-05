'use client'

import { useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { useQuery } from '@tanstack/react-query'

import apiClient from '@/lib/api'

import { Pagination } from '@/components/Pagination'
import { OwnerDrawer } from './components/OwnerDrawer'
import { OwnerFilterBar } from './components/OwnerFilterBar'
import { OwnersHeader } from './components/OwnersHeader'
import { OwnersTable } from './components/OwnersTable'
import type { Owner } from './types'

const PAGE_SIZE = 25

async function fetchOwners(): Promise<Owner[]> {
  const res = await apiClient.get('/owners/')
  return res.data
}

export default function PropietariosPage() {
  const searchParams = useSearchParams()

  const [companyFilter, setCompanyFilter] = useState('')
  const [search, setSearch] = useState('')
  const [filterLang, setFilterLang] = useState('')
  const [page, setPage] = useState(1)
  const [selectedOwner, setSelectedOwner] = useState<Owner | null>(null)

  const { data: owners = [], isLoading } = useQuery({
    queryKey: ['owners'],
    queryFn: fetchOwners,
  })

  // Auto-open drawer when arriving from ?id=
  useEffect(() => {
    const id = searchParams.get('id')
    if (!id || owners.length === 0) return
    const owner = owners.find(o => o.id === Number(id))
    if (owner) setSelectedOwner(owner)
  }, [searchParams, owners])

  // ── Filtering ──────────────────────────────────────────────────────────────

  const q = search.trim().toLowerCase()

  const filtered = owners.filter(o => {
    if (companyFilter && !o.properties.some(p => p.company === companyFilter)) return false
    if (filterLang && o.language !== filterLang) return false
    if (q && !(
      o.name.toLowerCase().includes(q) ||
      o.email.toLowerCase().includes(q) ||
      o.rfc.toLowerCase().includes(q) ||
      o.telefono.toLowerCase().includes(q)
    )) return false
    return true
  })

  const hasFilters = Boolean(q || filterLang)
  const totalPages = Math.ceil(filtered.length / PAGE_SIZE)
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const handleFilterChange = (field: 'search' | 'filterLang', value: string) => {
    if (field === 'search') setSearch(value)
    if (field === 'filterLang') setFilterLang(value)
    setPage(1)
  }

  const resetFilters = () => { setSearch(''); setFilterLang(''); setPage(1) }

  const closeDrawer = () => setSelectedOwner(null)

  const handleCompanyFilterChange = (company: string) => {
    setCompanyFilter(company)
    setPage(1)
    closeDrawer()
  }

  const handleSelectOwner = (owner: Owner) => {
    setSelectedOwner(current => current?.id === owner.id ? null : owner)
  }

  return (
    <div id="propietarios-page" className="flex flex-col flex-1 overflow-hidden bg-slate-950 relative">
      <OwnersHeader
        ownersCount={filtered.length}
        companyFilter={companyFilter}
        owners={filtered}
        onCompanyFilterChange={handleCompanyFilterChange}
      >
        <OwnerFilterBar
          search={search}
          filterLang={filterLang}
          hasFilters={hasFilters}
          onChange={handleFilterChange}
          onReset={resetFilters}
        />
      </OwnersHeader>

      <div id="propietarios-lista" className="flex-1 overflow-y-auto p-6">
        <OwnersTable
          owners={paginated}
          isLoading={isLoading}
          selectedOwnerId={selectedOwner?.id ?? null}
          onSelectOwner={handleSelectOwner}
        />
        <div className="mt-4">
          <Pagination
            page={page}
            totalPages={totalPages}
            totalItems={filtered.length}
            pageSize={PAGE_SIZE}
            itemLabel="propietarios"
            onChange={setPage}
          />
        </div>
      </div>

      <OwnerDrawer owner={selectedOwner} onClose={closeDrawer} />
    </div>
  )
}
