'use client'

import { ChevronDown, FileDown, RefreshCw, Users } from 'lucide-react'
import { useRef, useState, type ReactNode } from 'react'
import ExcelJS from 'exceljs'

import { COMPANY_FILTERS } from '../constants'
import type { Owner } from '../types'
import { formatPhone, getCompanyFilterLabel, getLanguageLabel } from '../utils'
import { OwnerSyncModal } from './OwnerSyncModal'

type OwnersHeaderProps = {
  ownersCount: number
  companyFilter: string
  owners: Owner[]
  children?: ReactNode
  onCompanyFilterChange: (company: string) => void
}

function buildRows(owners: Owner[]) {
  return owners.map(o => ({
    Nombre: o.name,
    Empresa: [...new Set(o.properties.map(p => p.company))].map(c => c.charAt(0).toUpperCase() + c.slice(1)).join(', '),
    Correo: o.email,
    Teléfono: formatPhone(o.telefono) || o.telefono,
    Nacionalidad: o.nacionalidad,
    RFC: o.rfc,
    Idioma: o.language ? getLanguageLabel(o.language) : '',
    Propiedades: o.properties.map(p => p.name).join(', '),
  }))
}

function exportCSV(owners: Owner[]) {
  const rows = buildRows(owners)
  const headers = Object.keys(rows[0] ?? {})
  const lines = [
    headers.join(','),
    ...rows.map(r =>
      headers.map(h => {
        const v = String(r[h as keyof typeof r] ?? '')
        return v.includes(',') || v.includes('"') ? `"${v.replace(/"/g, '""')}"` : v
      }).join(',')
    ),
  ]
  const blob = new Blob(['﻿' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'propietarios.csv'
  a.click()
  URL.revokeObjectURL(url)
}

async function exportExcel(owners: Owner[]) {
  const rows = buildRows(owners)
  const columns = [
    { key: 'Nombre',       header: 'Nombre',       width: 35 },
    { key: 'Empresa',      header: 'Empresa',      width: 12 },
    { key: 'Correo',       header: 'Correo',       width: 40 },
    { key: 'Teléfono',     header: 'Teléfono',     width: 22 },
    { key: 'Nacionalidad', header: 'Nacionalidad', width: 14 },
    { key: 'RFC',          header: 'RFC',          width: 16 },
    { key: 'Idioma',       header: 'Idioma',       width: 10 },
    { key: 'Propiedades',  header: 'Propiedades',  width: 60 },
  ]

  const wb = new ExcelJS.Workbook()
  const ws = wb.addWorksheet('Propietarios')

  ws.columns = columns
  ws.views = [{ state: 'frozen', ySplit: 1 }]

  // Header row styling
  const headerRow = ws.getRow(1)
  headerRow.eachCell(cell => {
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1e3a5f' } }
    cell.font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 11 }
    cell.alignment = { vertical: 'middle', horizontal: 'center' }
  })
  headerRow.height = 20

  // Data rows
  rows.forEach((row, i) => {
    const wsRow = ws.addRow(row)
    const bg = i % 2 === 0 ? 'FFF8FAFC' : 'FFE8F0FE'
    wsRow.eachCell(cell => {
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: bg } }
      cell.font = { color: { argb: 'FF1e293b' }, size: 10 }
      cell.alignment = { vertical: 'middle' }
    })
  })

  const buffer = await wb.xlsx.writeBuffer()
  const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'propietarios.xlsx'
  a.click()
  URL.revokeObjectURL(url)
}

function ExportMenu({ owners }: { owners: Owner[] }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  async function handle(fn: () => void | Promise<void>) {
    await fn()
    setOpen(false)
  }

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(v => !v)}
        disabled={owners.length === 0}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs bg-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-700 border border-slate-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
      >
        <FileDown className="w-3.5 h-3.5" />
        Exportar
        <ChevronDown className={['w-3 h-3 transition-transform', open ? 'rotate-180' : ''].join(' ')} />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute right-0 mt-1.5 w-40 bg-slate-800 border border-slate-700 rounded-lg shadow-xl z-20 overflow-hidden">
            <button
              onClick={() => handle(() => exportCSV(owners))}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 text-xs text-slate-300 hover:bg-slate-700 transition-colors"
            >
              <span className="w-4 h-4 rounded border border-slate-500 flex items-center justify-center flex-shrink-0">
                <span className="text-[9px] font-bold text-slate-400">CSV</span>
              </span>
              Exportar CSV
            </button>
            <button
              onClick={() => handle(() => exportExcel(owners))}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 text-xs text-slate-300 hover:bg-slate-700 transition-colors"
            >
              <span className="w-4 h-4 rounded border border-slate-500 flex items-center justify-center flex-shrink-0">
                <span className="text-[9px] font-bold text-emerald-400">XLS</span>
              </span>
              Exportar Excel
            </button>
          </div>
        </>
      )}
    </div>
  )
}

export function OwnersHeader({
  ownersCount,
  companyFilter,
  owners,
  children,
  onCompanyFilterChange,
}: OwnersHeaderProps) {
  const [syncOpen, setSyncOpen] = useState(false)

  return (
    <>
    <div id="propietarios-header" className="flex-shrink-0 bg-slate-900 border-b border-slate-800 px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-primary-700/30 flex items-center justify-center">
            <Users className="w-4 h-4 text-primary-400" />
          </div>
          <div>
            <h1 className="text-base font-semibold text-slate-100">Propietarios</h1>
            <p className="text-xs text-slate-400">
              {ownersCount} propietario{ownersCount !== 1 ? 's' : ''} registrado{ownersCount !== 1 ? 's' : ''}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setSyncOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs bg-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-700 border border-slate-700 transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Sincronizar datos
          </button>

          <ExportMenu owners={owners} />

          <div id="propietarios-filter" className="flex rounded-lg border border-slate-700 overflow-hidden text-xs">
            {COMPANY_FILTERS.map((company) => (
              <button
                key={company}
                onClick={() => onCompanyFilterChange(company)}
                className={[
                  'px-3 py-1.5 transition-colors',
                  companyFilter === company
                    ? 'bg-primary-700 text-white'
                    : 'bg-slate-800 text-slate-400 hover:text-slate-200',
                ].join(' ')}
              >
                {getCompanyFilterLabel(company)}
              </button>
            ))}
          </div>
        </div>
      </div>
      {children}
    </div>

    {syncOpen && <OwnerSyncModal onClose={() => setSyncOpen(false)} />}
    </>
  )
}
