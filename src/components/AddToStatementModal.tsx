'use client'

import React, { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { X, CheckCircle, AlertTriangle } from 'lucide-react'
import apiClient from '@/lib/api'
import { AddStatementSearchStep } from './AddStatementSearchStep'
import { AddStatementPickerStep } from './AddStatementPickerStep'
import { AddStatementSectionStep } from './AddStatementSectionStep'
import type { StatementSummary, CategoryDriveFile, LineForm } from '@/app/estados/types'

interface AddToStatementModalProps {
  mappedValues: Record<string, string>
  driveFiles?: CategoryDriveFile[]
  onClose: () => void
}

function formatCurrency(val: string): string {
  const n = parseFloat(val || '0')
  if (!n) return '—'
  return `$${n.toLocaleString('es-MX', { minimumFractionDigits: 2 })}`
}

export function AddToStatementModal({ mappedValues, driveFiles, onClose }: AddToStatementModalProps) {
  const qc = useQueryClient()
  const [selectedFileId, setSelectedFileId] = useState<string | null>(null)
  const [keyword, setKeyword] = useState('')
  const [selectedStatement, setSelectedStatement] = useState<StatementSummary | null>(null)
  const [selectedSectionId, setSelectedSectionId] = useState<number | null>(null)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [step, setStep] = useState<'search' | 'statement' | 'section'>(driveFiles ? 'search' : 'statement')

  const { data: statements = [], isLoading } = useQuery<StatementSummary[]>({
    queryKey: ['statements-draft'],
    queryFn: () => apiClient.get('/statements/?status=draft').then(r => r.data),
    staleTime: 30_000,
  })

  const hasAmount = !!(parseFloat(mappedValues.income || '0') || parseFloat(mappedValues.expense || '0'))

  async function handleCreate() {
    if (!selectedSectionId) return
    setSaving(true)
    setError(null)
    try {
      await apiClient.post(`/sections/${selectedSectionId}/lines/`, {
        date: mappedValues.date || null,
        payee: mappedValues.payee || '',
        expense: parseFloat(mappedValues.expense || '0'),
        income: parseFloat(mappedValues.income || '0'),
        category: mappedValues.category || '',
        memo: mappedValues.memo || '',
      })
      qc.invalidateQueries({ queryKey: ['statements'] })
      qc.invalidateQueries({ queryKey: ['statements-draft'] })
      setSaved(true)
      setTimeout(onClose, 1200)
    } catch (e: any) {
      const msg = e?.response?.data?.detail
        || Object.values(e?.response?.data ?? {}).flat().join(' ')
        || 'Error al crear la línea.'
      setError(msg)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl w-full max-w-2xl mx-4 flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800 flex-shrink-0">
          <h2 className="text-sm font-semibold text-slate-100">Agregar a estado de cuenta</h2>
          <button onClick={onClose} className="p-1 hover:bg-slate-800 rounded-lg transition-colors">
            <X className="w-4 h-4 text-slate-400" />
          </button>
        </div>

        {/* Data preview chips */}
        <div className="px-5 py-3 border-b border-slate-800 flex-shrink-0">
          <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wide mb-2">Datos a agregar</p>
          <div className="flex flex-wrap gap-1.5">
            {[
              { label: 'Fecha', val: mappedValues.date },
              { label: 'Concepto', val: mappedValues.payee },
              { label: 'Gasto', val: formatCurrency(mappedValues.expense) },
              { label: 'Ingreso', val: formatCurrency(mappedValues.income) },
              { label: 'Categoría', val: mappedValues.category },
              { label: 'Notas', val: mappedValues.memo },
            ].filter(f => f.val && f.val !== '—').map(f => (
              <span key={f.label} className="inline-flex items-center gap-1 rounded-full bg-slate-800 border border-slate-700 px-2 py-1 text-[11px]">
                <span className="text-slate-500">{f.label}:</span>
                <span className="font-medium text-slate-100">{f.val}</span>
              </span>
            ))}
          </div>
          {!hasAmount && (
            <p className="mt-2 flex items-center gap-1.5 text-[11px] text-amber-400">
              <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0" />
              Esta fila no tiene monto mapeado — se creará con valor $0.
            </p>
          )}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-hidden flex flex-col">
          {saved ? (
            <div className="flex flex-col items-center justify-center flex-1 gap-3">
              <CheckCircle className="w-10 h-10 text-green-400" />
              <p className="text-sm font-semibold text-slate-100">Línea creada correctamente</p>
            </div>
          ) : step === 'search' && driveFiles ? (
            <AddStatementSearchStep
              keyword={keyword}
              selectedFileId={selectedFileId}
              driveFiles={driveFiles}
              onKeywordChange={setKeyword}
              onFileChange={setSelectedFileId}
              onContinue={() => setStep('statement')}
              onRowSelect={(values) => {
                Object.entries(values).forEach(([k, v]) => {
                  if (v !== undefined) mappedValues[k] = String(v)
                })
                setStep('statement')
              }}
            />
          ) : step === 'statement' ? (
            <div className="flex-1 overflow-y-auto px-5 py-4">
              <AddStatementPickerStep
                statements={statements}
                isLoading={isLoading}
                onSelect={(stmt) => {
                  setSelectedStatement(stmt)
                  setStep('section')
                }}
                onBack={() => setStep('search')}
              />
            </div>
          ) : step === 'section' && selectedStatement ? (
            <div className="flex-1 overflow-y-auto px-5 py-4">
              <AddStatementSectionStep
                statement={selectedStatement}
                selectedSectionId={selectedSectionId}
                error={error}
                onSelect={setSelectedSectionId}
                onBack={() => setStep('statement')}
              />
            </div>
          ) : null}
        </div>

        {/* Footer */}
        {step === 'section' && selectedStatement && !saved && (
          <div className="flex justify-end gap-2 px-5 py-4 border-t border-slate-800 flex-shrink-0">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-sm text-slate-400 hover:bg-slate-800 transition-colors"
            >
              Cancelar
            </button>
            <button
              onClick={handleCreate}
              disabled={!selectedSectionId || saving}
              className="px-4 py-2 rounded-xl text-sm font-medium bg-primary-700 hover:bg-primary-600 disabled:opacity-50 disabled:cursor-not-allowed text-white transition-colors"
            >
              {saving ? 'Creando…' : 'Crear línea'}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
