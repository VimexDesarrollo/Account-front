'use client'

import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Download, Plus, RefreshCw, FileUp } from 'lucide-react'
import { exchangeRatesApi } from '@/lib/services'
import { ExchangeRate } from './types'
import { MonthNavigator } from './components/MonthNavigator'
import { ExchangeRateTable } from './components/ExchangeRateTable'
import { AddExchangeRateModal } from './components/AddExchangeRateModal'
import { ImportCSVModal } from './components/ImportCSVModal'
import { DateFilterPopover, DateFilter } from './components/DateFilterPopover'

type Tab = 'banxico' | 'bbva'

const MONTHS = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']

function currentMonth() {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
}

function monthKey(year: string, monthIndex: number) {
  return `${year}-${String(monthIndex + 1).padStart(2, '0')}`
}

export default function TipoDeCambioPage() {
  const [month, setMonth] = useState(currentMonth)
  const [tab, setTab] = useState<Tab>('banxico')
  const [showAdd, setShowAdd] = useState(false)
  const [showImport, setShowImport] = useState(false)
  const [dateFilter, setDateFilter] = useState<DateFilter>(null)
  const [banxicoError, setBanxicoError] = useState<string | null>(null)
  const queryClient = useQueryClient()

  const year = month.split('-')[0]
  const activeMonthIndex = parseInt(month.split('-')[1]) - 1

  const { data: rates = [], isLoading } = useQuery<ExchangeRate[]>({
    queryKey: ['exchange-rates', month],
    queryFn: () => exchangeRatesApi.list(month),
    staleTime: 60_000,
  })

  const filteredRates = (() => {
    if (!dateFilter) return rates
    if (dateFilter.mode === 'specific' && dateFilter.date)
      return rates.filter(r => r.date === dateFilter.date)
    if (dateFilter.mode === 'range')
      return rates.filter(r =>
        (!dateFilter.from || r.date >= dateFilter.from) &&
        (!dateFilter.to || r.date <= dateFilter.to)
      )
    if (dateFilter.mode === 'compare' && dateFilter.dates.some(Boolean))
      return rates.filter(r => dateFilter.dates.includes(r.date))
    return rates
  })()

  const compareDates = dateFilter?.mode === 'compare' ? dateFilter.dates : null

  function handleFilterChange(f: DateFilter) {
    setDateFilter(f)
    // Auto-jump to month when a specific date is selected
    if (f?.mode === 'specific' && f.date) {
      const m = f.date.slice(0, 7)
      if (m !== month) setMonth(m)
    }
    if (f?.mode === 'range' && f.from) {
      const m = f.from.slice(0, 7)
      if (m !== month) setMonth(m)
    }
  }

  function changeMonth(m: string) {
    setMonth(m)
    setDateFilter(null)
  }

  const { mutate: fetchBanxico, isPending: fetchingBanxico } = useMutation({
    mutationFn: () => exchangeRatesApi.fetchBanxico(month),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['exchange-rates', month] })
      setBanxicoError(null)
    },
    onError: (err: unknown) => {
      const msg = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail
      setBanxicoError(msg ?? 'Error al obtener datos de Banxico.')
    },
  })

  return (
    <div className="flex flex-col h-full bg-slate-950">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 flex-shrink-0">
        <div>
          <h1 className="text-lg font-bold text-white">Tipo de Cambio</h1>
          <p className="text-xs text-slate-500 mt-0.5">USD / MXN diario</p>
        </div>
        <div className="flex items-center gap-3">
          {tab === 'banxico' && (
            <>
              <MonthNavigator month={month} onChange={changeMonth} />
              <div className="w-px h-6 bg-slate-700" />
              <button
                onClick={() => fetchBanxico()}
                disabled={fetchingBanxico}
                className="flex items-center gap-1.5 px-3 py-1.5 text-sm rounded-lg bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 border border-slate-700 transition-colors disabled:opacity-50"
              >
                {fetchingBanxico
                  ? <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  : <Download className="w-3.5 h-3.5" />
                }
                Obtener Banxico
              </button>
            </>
          )}
          {tab === 'bbva' && (
            <>
              <button
                onClick={() => setShowImport(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 text-sm rounded-lg bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 border border-slate-700 transition-colors"
              >
                <FileUp className="w-3.5 h-3.5" />
                Importar CSV
              </button>
              <button
                onClick={() => setShowAdd(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 text-sm rounded-lg bg-primary-700 text-white hover:bg-primary-600 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                Agregar
              </button>
            </>
          )}
        </div>
      </div>

      {/* Main tabs + date filter */}
      <div className="flex items-end justify-between px-6 pt-4 flex-shrink-0">
        <div className="flex gap-1">
          <TabButton active={tab === 'banxico'} onClick={() => setTab('banxico')}>
            Banxico
          </TabButton>
          <TabButton active={tab === 'bbva'} onClick={() => setTab('bbva')}>
            BBVA
          </TabButton>
        </div>
        <div className="mb-1">
          <DateFilterPopover value={dateFilter} onChange={handleFilterChange} />
        </div>
      </div>

      {/* BBVA month sub-tabs */}
      {tab === 'bbva' && (
        <div className="flex items-center gap-1 px-6 py-2 border-b border-slate-800 flex-shrink-0 overflow-x-auto">
          {MONTHS.map((label, i) => {
            const key = monthKey(year, i)
            const isActive = key === month
            return (
              <button
                key={key}
                onClick={() => changeMonth(key)}
                className={[
                  'px-3 py-1 text-xs font-medium rounded-md whitespace-nowrap transition-colors',
                  isActive
                    ? 'bg-primary-700 text-white'
                    : 'text-slate-500 hover:text-slate-200 hover:bg-slate-800',
                ].join(' ')}
              >
                {label}
              </button>
            )
          })}
          <div className="ml-auto flex items-center gap-1 pl-3 border-l border-slate-700">
            <button
              onClick={() => changeMonth(monthKey(String(parseInt(year) - 1), activeMonthIndex))}
              className="px-2 py-1 text-xs text-slate-500 hover:text-slate-200 hover:bg-slate-800 rounded-md transition-colors"
            >
              ◀ {parseInt(year) - 1}
            </button>
            <span className="text-xs font-semibold text-slate-300 px-1">{year}</span>
            <button
              onClick={() => changeMonth(monthKey(String(parseInt(year) + 1), activeMonthIndex))}
              className="px-2 py-1 text-xs text-slate-500 hover:text-slate-200 hover:bg-slate-800 rounded-md transition-colors"
            >
              {parseInt(year) + 1} ▶
            </button>
          </div>
        </div>
      )}

      {/* Error banner */}
      {banxicoError && (
        <div className="mx-6 mt-3 px-4 py-2.5 bg-red-900/30 border border-red-700/50 rounded-lg text-red-300 text-sm flex-shrink-0">
          {banxicoError}
        </div>
      )}

      {/* Table */}
      <div className="flex-1 overflow-auto px-6 py-4">
        {isLoading ? (
          <div className="flex items-center justify-center h-40 text-slate-500 text-sm">
            Cargando…
          </div>
        ) : (
          <ExchangeRateTable rates={filteredRates} month={month} tab={tab} compareDates={compareDates ?? undefined} />
        )}
      </div>

      {showAdd && (
        <AddExchangeRateModal month={month} onClose={() => setShowAdd(false)} />
      )}
      {showImport && (
        <ImportCSVModal month={month} onClose={() => setShowImport(false)} />
      )}
    </div>
  )
}

function TabButton({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={[
        'px-4 py-2 text-sm font-medium rounded-t-lg border-b-2 transition-colors',
        active
          ? 'text-primary-300 border-primary-400 bg-slate-800/50'
          : 'text-slate-500 border-transparent hover:text-slate-300 hover:bg-slate-800/30',
      ].join(' ')}
    >
      {children}
    </button>
  )
}
