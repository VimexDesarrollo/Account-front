'use client'

import { useRef, useState } from 'react'
import { X, Upload, CheckCircle, AlertCircle } from 'lucide-react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { exchangeRatesApi } from '@/lib/services'

type Row = {
  date: string        // YYYY-MM-DD
  bank_sale: string | null
  bank_purchase: string | null
}

type ImportStatus = 'idle' | 'previewing' | 'importing' | 'done'

type Props = {
  onClose: () => void
  month: string
}

function parseAmount(raw: string): string | null {
  const clean = raw.replace(/[$\s]/g, '').trim()
  if (!clean || clean === 'N/E') return null
  const n = parseFloat(clean)
  return isNaN(n) ? null : n.toFixed(4)
}

function parseDateDMY(raw: string): string | null {
  const match = raw.trim().match(/^(\d{2})\/(\d{2})\/(\d{4})$/)
  if (!match) return null
  return `${match[3]}-${match[2]}-${match[1]}`
}

function parseCSV(text: string): Row[] {
  const lines = text.split('\n').map(l => l.trim()).filter(Boolean)
  const rows: Row[] = []

  for (const line of lines) {
    const fields = line.split(',')
    const date = parseDateDMY(fields[0] ?? '')
    if (!date) continue

    const bbvaSale = parseAmount(fields[3] ?? '')
    const bbvaPurchase = parseAmount(fields[4] ?? '')

    if (!bbvaSale && !bbvaPurchase) continue

    rows.push({ date, bank_sale: bbvaSale, bank_purchase: bbvaPurchase })
  }

  return rows
}

export function ImportCSVModal({ onClose, month }: Props) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [rows, setRows] = useState<Row[]>([])
  const [status, setStatus] = useState<ImportStatus>('idle')
  const [progress, setProgress] = useState(0)
  const [errors, setErrors] = useState<string[]>([])
  const queryClient = useQueryClient()

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = ev => {
      const text = ev.target?.result as string
      const parsed = parseCSV(text)
      setRows(parsed)
      setStatus('previewing')
    }
    reader.readAsText(file, 'utf-8')
  }

  async function handleImport() {
    setStatus('importing')
    setProgress(0)
    const errs: string[] = []

    for (let i = 0; i < rows.length; i++) {
      const row = rows[i]
      try {
        await exchangeRatesApi.create({
          date: row.date,
          bank_name: 'BBVA',
          ...(row.bank_sale ? { bank_sale: row.bank_sale } : {}),
          ...(row.bank_purchase ? { bank_purchase: row.bank_purchase } : {}),
        })
      } catch {
        errs.push(row.date)
      }
      setProgress(i + 1)
    }

    setErrors(errs)
    setStatus('done')
    queryClient.invalidateQueries({ queryKey: ['exchange-rates', month] })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
      <div className="bg-slate-800 border border-slate-700 rounded-xl shadow-2xl w-full max-w-lg mx-4 flex flex-col max-h-[80vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-700 flex-shrink-0">
          <h2 className="text-base font-semibold text-white">Importar CSV — BBVA</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-auto px-5 py-4">
          {/* Step 1: file picker */}
          {status === 'idle' && (
            <div className="flex flex-col items-center gap-4 py-8">
              <p className="text-sm text-slate-400 text-center">
                Selecciona el archivo CSV exportado del Excel de la contadora.<br />
                Se importarán las columnas <span className="text-white font-medium">BBVA Venta</span> y <span className="text-white font-medium">BBVA Compra</span>.
              </p>
              <button
                onClick={() => fileRef.current?.click()}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary-700 text-white hover:bg-primary-600 transition-colors text-sm"
              >
                <Upload className="w-4 h-4" />
                Seleccionar archivo
              </button>
              <input ref={fileRef} type="file" accept=".csv" className="hidden" onChange={handleFile} />
            </div>
          )}

          {/* Step 2: preview */}
          {status === 'previewing' && (
            <>
              <p className="text-sm text-slate-400 mb-3">
                Se encontraron <span className="text-white font-semibold">{rows.length} filas</span> con datos de BBVA. Revisa antes de importar:
              </p>
              <div className="border border-slate-700 rounded-lg overflow-hidden">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="bg-slate-700/60 text-slate-400">
                      <th className="px-3 py-2 text-left">Fecha</th>
                      <th className="px-3 py-2 text-right">Venta</th>
                      <th className="px-3 py-2 text-right">Compra</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map(row => (
                      <tr key={row.date} className="border-t border-slate-700">
                        <td className="px-3 py-1.5 text-slate-300">{row.date}</td>
                        <td className="px-3 py-1.5 text-right font-mono text-slate-300">
                          {row.bank_sale ?? <span className="text-slate-600">—</span>}
                        </td>
                        <td className="px-3 py-1.5 text-right font-mono text-slate-300">
                          {row.bank_purchase ?? <span className="text-slate-600">—</span>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {/* Step 3: importing */}
          {status === 'importing' && (
            <div className="flex flex-col items-center gap-4 py-8">
              <p className="text-sm text-slate-400">Importando {progress} de {rows.length}…</p>
              <div className="w-full bg-slate-700 rounded-full h-2">
                <div
                  className="bg-primary-500 h-2 rounded-full transition-all"
                  style={{ width: `${(progress / rows.length) * 100}%` }}
                />
              </div>
            </div>
          )}

          {/* Step 4: done */}
          {status === 'done' && (
            <div className="flex flex-col items-center gap-3 py-8">
              <CheckCircle className="w-10 h-10 text-green-400" />
              <p className="text-sm text-slate-300 font-medium">
                {rows.length - errors.length} de {rows.length} filas importadas correctamente.
              </p>
              {errors.length > 0 && (
                <div className="w-full bg-red-900/30 border border-red-700/50 rounded-lg px-4 py-2 text-xs text-red-300">
                  <div className="flex items-center gap-1.5 mb-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>Errores en: {errors.join(', ')}</span>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-4 border-t border-slate-700 flex justify-end gap-2 flex-shrink-0">
          <button onClick={onClose} className="btn-ghost text-sm">
            {status === 'done' ? 'Cerrar' : 'Cancelar'}
          </button>
          {status === 'previewing' && (
            <button
              onClick={handleImport}
              disabled={rows.length === 0}
              className="btn-primary text-sm disabled:opacity-50"
            >
              Importar {rows.length} filas
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
