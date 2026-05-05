'use client'

import { useState } from 'react'
import { X } from 'lucide-react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { exchangeRatesApi } from '@/lib/services'

type Props = {
  onClose: () => void
  month: string
}

const empty = { date: '', banxico_rate: '', bank_name: '', bank_sale: '', bank_purchase: '' }

export function AddExchangeRateModal({ onClose, month }: Props) {
  const [form, setForm] = useState({ ...empty, date: `${month}-01` })
  const [error, setError] = useState<string | null>(null)
  const queryClient = useQueryClient()

  const { mutate, isPending } = useMutation({
    mutationFn: () => {
      const payload: Record<string, unknown> = { date: form.date }
      if (form.banxico_rate) payload.banxico_rate = form.banxico_rate
      if (form.bank_name) payload.bank_name = form.bank_name
      if (form.bank_sale) payload.bank_sale = form.bank_sale
      if (form.bank_purchase) payload.bank_purchase = form.bank_purchase
      return exchangeRatesApi.create(payload)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['exchange-rates', month] })
      onClose()
    },
    onError: (err: unknown) => {
      const msg = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail
      setError(msg ?? 'Error al guardar el tipo de cambio.')
    },
  })

  function handleChange(field: keyof typeof form, value: string) {
    setForm(prev => ({ ...prev, [field]: value }))
    setError(null)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
      <div className="bg-slate-800 border border-slate-700 rounded-xl shadow-2xl w-full max-w-sm mx-4">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-700">
          <h2 className="text-base font-semibold text-white">Agregar tipo de cambio</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-5 py-4 flex flex-col gap-3">
          <Field label="Fecha" required>
            <input
              type="date"
              value={form.date}
              onChange={e => handleChange('date', e.target.value)}
              className="input-dark w-full"
            />
          </Field>
          <Field label="Banxico">
            <input
              type="number"
              step="0.0001"
              placeholder="17.5000"
              value={form.banxico_rate}
              onChange={e => handleChange('banxico_rate', e.target.value)}
              className="input-dark w-full"
            />
          </Field>
          <Field label="Banco">
            <input
              type="text"
              placeholder="BBVA"
              value={form.bank_name}
              onChange={e => handleChange('bank_name', e.target.value)}
              className="input-dark w-full"
            />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Venta">
              <input
                type="number"
                step="0.0001"
                placeholder="18.0000"
                value={form.bank_sale}
                onChange={e => handleChange('bank_sale', e.target.value)}
                className="input-dark w-full"
              />
            </Field>
            <Field label="Compra">
              <input
                type="number"
                step="0.0001"
                placeholder="17.6000"
                value={form.bank_purchase}
                onChange={e => handleChange('bank_purchase', e.target.value)}
                className="input-dark w-full"
              />
            </Field>
          </div>

          {error && <p className="text-red-400 text-xs">{error}</p>}
        </div>

        <div className="px-5 py-4 border-t border-slate-700 flex justify-end gap-2">
          <button onClick={onClose} className="btn-ghost text-sm">Cancelar</button>
          <button
            onClick={() => mutate()}
            disabled={!form.date || isPending}
            className="btn-primary text-sm disabled:opacity-50"
          >
            {isPending ? 'Guardando…' : 'Guardar'}
          </button>
        </div>
      </div>
    </div>
  )
}

function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-medium text-slate-400 mb-1">
        {label}{required && <span className="text-red-400 ml-0.5">*</span>}
      </label>
      {children}
    </div>
  )
}
