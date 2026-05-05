'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { Cloud, RefreshCw } from 'lucide-react'

import { ChoiceCheckbox } from './ChoiceCheckbox'
import { DatePickerField } from './DatePickerField'
import { ChainedSearchModal } from './ChainedSearchModal'
import { Modal } from './Modal'
import type { CategoryDriveFile, ExpenseCategory, LineForm, PropertyQueryState, SectionForm, StmtForm } from '../types'
import apiClient from '@/lib/api'

type CreateStatementModalProps = {
  open: boolean
  form: StmtForm
  error: string | null
  isPending: boolean
  propertyState: PropertyQueryState
  onClose: () => void
  onSubmit: (event: React.FormEvent) => void
  onChange: <K extends keyof StmtForm>(field: K, value: StmtForm[K]) => void
}

export function CreateStatementModal({
  open,
  form,
  error,
  isPending,
  propertyState,
  onClose,
  onSubmit,
  onChange,
}: CreateStatementModalProps) {
  const { availableProperties, propertiesLoading, propertiesError, propertiesQueryError } = propertyState
  const selectedProperty = availableProperties.find((property) => property.id === form.property) ?? null
  const [propertySearch, setPropertySearch] = useState('')
  const [isPropertyListOpen, setIsPropertyListOpen] = useState(false)

  useEffect(() => {
    setPropertySearch(selectedProperty ? selectedProperty.name : '')
    setIsPropertyListOpen(false)
  }, [selectedProperty, open])

  const filteredProperties = useMemo(() => {
    const query = propertySearch.trim().toLowerCase()
    if (!query) return availableProperties

    return availableProperties.filter((property) =>
      property.name.toLowerCase().includes(query) ||
      property.company.toLowerCase().includes(query) ||
      property.property_id.toLowerCase().includes(query) ||
      property.nom_code.toLowerCase().includes(query),
    )
  }, [availableProperties, propertySearch])

  if (!open) return null

  return (
    <Modal title="Nuevo estado" onClose={onClose}>
      <form onSubmit={onSubmit} className="space-y-5">
        <div
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
              setIsPropertyListOpen(false)
            }
          }}
        >
          <label className="block text-sm font-medium text-slate-200 mb-2">Propiedad *</label>
          <input
            type="text"
            className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-primary-600"
            value={propertySearch}
            onChange={(e) => {
              setPropertySearch(e.target.value)
              setIsPropertyListOpen(true)
              if (form.property !== '') {
                onChange('property', '')
              }
            }}
            onFocus={() => setIsPropertyListOpen(true)}
            placeholder="Busca una propiedad por nombre, código o empresa"
            disabled={propertiesLoading || propertiesError || availableProperties.length === 0}
          />
          {!propertiesLoading && !propertiesError && availableProperties.length > 0 && isPropertyListOpen && (
            <div className="mt-2 rounded-xl border border-slate-700 bg-slate-950/70 overflow-hidden">
              <div className="max-h-44 overflow-y-auto">
                {filteredProperties.length === 0 ? (
                  <p className="px-3 py-2 text-xs text-slate-500">
                    No encontramos propiedades con ese criterio.
                  </p>
                ) : (
                  filteredProperties.map((property) => {
                    const isSelected = form.property === property.id
                    return (
                      <button
                        key={property.id}
                        type="button"
                        onClick={() => {
                          onChange('property', property.id)
                          setPropertySearch(property.name)
                          setIsPropertyListOpen(false)
                        }}
                        className={[
                          'w-full px-3 py-2 text-left text-xs border-b border-slate-800 last:border-b-0 transition-colors',
                          isSelected
                            ? 'bg-primary-900/30 text-primary-200'
                            : 'text-slate-300 hover:bg-slate-800/80',
                        ].join(' ')}
                      >
                        <span className="block font-medium">{property.name}</span>
                        <span className="block text-[11px] text-slate-500">
                          {property.company}
                          {property.property_id ? ` · ${property.property_id}` : ''}
                          {property.nom_code ? ` · ${property.nom_code}` : ''}
                        </span>
                      </button>
                    )
                  })
                )}
              </div>
            </div>
          )}
          {!propertiesLoading && !propertiesError && availableProperties.length > 0 && form.property === '' && !isPropertyListOpen && (
            <p className="mt-1 text-xs text-slate-500">
              Haz clic en el campo para buscar una propiedad.
            </p>
          )}
          {!propertiesLoading && !propertiesError && selectedProperty && (
            <p className="mt-1 text-xs text-emerald-400">
              Seleccionada: {selectedProperty.name} ({selectedProperty.company})
            </p>
          )}
          {propertiesLoading && (
            <p className="mt-1 text-xs text-slate-500">Estamos cargando la lista de propiedades.</p>
          )}
          {propertiesError && (
            <p className="mt-1 text-xs text-red-400">
              No pudimos cargar las propiedades.
              {' '}
              {String((propertiesQueryError as any)?.response?.data?.detail || (propertiesQueryError as Error)?.message || '')}
            </p>
          )}
          {!propertiesLoading && !propertiesError && availableProperties.length === 0 && (
            <p className="mt-1 text-xs text-amber-400">
              No hay propiedades activas disponibles.
              {' '}
              <Link href="/propiedades" className="underline underline-offset-2 hover:text-amber-300">
                Revisa el catálogo de propiedades
              </Link>
              .
            </p>
          )}
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-950/40 p-4 space-y-3">
          <div>
            <p className="text-sm font-medium text-slate-100">Estado de Cuenta de Gastos</p>
            <p className="text-xs text-slate-500 mt-1">Este bloque siempre se crea en MXN.</p>
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-2">Periodo *</label>
            <div className="grid grid-cols-2 gap-3">
              <DatePickerField
                label="Inicio periodo"
                value={form.expenses_period_start}
                onChange={(nextValue) => onChange('expenses_period_start', nextValue)}
                required
              />
              <DatePickerField
                label="Fin periodo"
                value={form.expenses_period_end}
                onChange={(nextValue) => onChange('expenses_period_end', nextValue)}
                required
              />
            </div>
          </div>
        </div>

        <ChoiceCheckbox
          checked={form.include_rents_section}
          onChange={(checked) => onChange('include_rents_section', checked)}
          title="Opcional: crear estado de cuenta de reservas"
          description="Solo será visible si este checkbox está seleccionado."
        />

        {form.include_rents_section && (
          <div className="rounded-2xl border border-emerald-800/40 bg-emerald-950/10 p-4 space-y-3">
            <div>
              <p className="text-sm font-medium text-emerald-200">Estado de Cuenta de Reservas</p>
              <p className="text-xs text-emerald-300/70 mt-1">Este bloque se crea en USD.</p>
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-2">Periodo *</label>
              <div className="grid grid-cols-2 gap-3">
                <DatePickerField
                  label="Inicio periodo"
                  value={form.rents_period_start}
                  onChange={(nextValue) => onChange('rents_period_start', nextValue)}
                  required
                />
                <DatePickerField
                  label="Fin periodo"
                  value={form.rents_period_end}
                  onChange={(nextValue) => onChange('rents_period_end', nextValue)}
                  required
                />
              </div>
            </div>
          </div>
        )}

        {error && <p className="text-xs text-red-400">{error}</p>}

        <div className="flex justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm transition-colors"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={isPending || propertiesLoading || propertiesError || availableProperties.length === 0}
            className="px-4 py-2 rounded-lg bg-primary-700 hover:bg-primary-600 text-white text-sm font-medium transition-colors disabled:opacity-50"
          >
            {isPending ? 'Creando…' : 'Crear'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

type SectionModalProps = {
  open: boolean
  form: SectionForm
  error: string | null
  isPending: boolean
  onClose: () => void
  onSubmit: (event: React.FormEvent) => void
  onChange: <K extends keyof SectionForm>(field: K, value: SectionForm[K]) => void
}

export function SectionModal({
  open,
  form,
  error,
  isPending,
  onClose,
  onSubmit,
  onChange,
}: SectionModalProps) {
  if (!open) return null

  return (
    <Modal title="Agregar sección" onClose={onClose}>
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label className="block text-xs text-slate-400 mb-1">Tipo *</label>
          <select
            className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-primary-600"
            value={form.section_type}
            onChange={(e) => onChange('section_type', e.target.value)}
          >
            <option value="expenses">Gastos</option>
            <option value="rents">Rentas</option>
          </select>
        </div>
        <div>
          <label className="block text-xs text-slate-400 mb-1">Moneda *</label>
          <select
            className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-primary-600"
            value={form.currency}
            onChange={(e) => onChange('currency', e.target.value)}
          >
            <option value="MXN">Pesos (MXN)</option>
            <option value="USD">Dólares (USD)</option>
          </select>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-slate-400 mb-1">Inicio del periodo *</label>
            <input
              type="date"
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-primary-600"
              value={form.period_start}
              onChange={(e) => onChange('period_start', e.target.value)}
              required
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Fin del periodo *</label>
            <input
              type="date"
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-primary-600"
              value={form.period_end}
              onChange={(e) => onChange('period_end', e.target.value)}
              required
            />
          </div>
        </div>
        <div>
          <label className="block text-xs text-slate-400 mb-1">Saldo inicial</label>
          <input
            type="number"
            step="0.01"
            className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-primary-600"
            value={form.opening_balance}
            onChange={(e) => onChange('opening_balance', e.target.value)}
          />
        </div>
        {error && <p className="text-xs text-red-400">{error}</p>}
        <div className="flex justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm transition-colors"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={isPending}
            className="px-4 py-2 rounded-lg bg-primary-700 hover:bg-primary-600 text-white text-sm font-medium transition-colors disabled:opacity-50"
          >
            {isPending ? 'Guardando…' : 'Agregar sección'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

type LineModalProps = {
  open: boolean
  title?: string
  form: LineForm
  error: string | null
  isPending: boolean
  sectionId: number | null
  categories: ExpenseCategory[]
  driveFiles?: CategoryDriveFile[]
  propertyName?: string
  propertyCode?: string
  canManage?: boolean
  sectionPeriodStart?: string | null
  sectionPeriodEnd?: string | null
  onClose: () => void
  onSubmit: (event: React.FormEvent) => void
  onChange: <K extends keyof LineForm>(field: K, value: LineForm[K]) => void
}

export function LineModal({
  open,
  title = 'Agregar línea',
  form,
  error,
  isPending,
  sectionId,
  categories,
  driveFiles,
  propertyName,
  propertyCode,
  canManage = false,
  sectionPeriodStart,
  sectionPeriodEnd,
  onClose,
  onSubmit,
  onChange,
}: LineModalProps) {
  const [autofillLoading, setAutofillLoading] = useState(false)
  const [autofillError, setAutofillError] = useState<string | null>(null)
  const [showDrivePicker, setShowDrivePicker] = useState(false)

  // Derive type from current form values; default to 'expense' when both are empty
  const lineType: 'income' | 'expense' = parseFloat(form.income) > 0 ? 'income' : 'expense'
  const amountValue = lineType === 'income' ? form.income : form.expense

  function handleTypeChange(type: 'income' | 'expense') {
    if (type === 'income') {
      onChange('expense', '0')
    } else {
      onChange('income', '0')
    }
  }

  function handleAmountChange(value: string) {
    if (lineType === 'income') {
      onChange('income', value)
    } else {
      onChange('expense', value)
    }
  }

  const selectedCategory = categories.find((c) => c.slug === form.category) ?? null
  const activeDriveFiles = driveFiles ?? selectedCategory?.drive_files ?? []
  const usePickerFlow = activeDriveFiles.length > 0
  const canAutofill =
    form.category === 'property_management' &&
    sectionId !== null &&
    activeDriveFiles.length > 0

  async function handleAutofill() {
    if (!selectedCategory || sectionId === null) return
    setAutofillLoading(true)
    setAutofillError(null)
    try {
      const res = await apiClient.post(`/expense-categories/${selectedCategory.id}/autofill/`, {
        section_id: sectionId,
      })
      onChange('income', '0')
      onChange('expense', res.data.expense)
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail ??
        'No se pudo obtener el fee desde Drive.'
      setAutofillError(msg)
    } finally {
      setAutofillLoading(false)
    }
  }

  function handleDriveClick() {
    if (usePickerFlow) {
      setShowDrivePicker(true)
    } else {
      handleAutofill()
    }
  }

  function handlePickerSelect(values: Partial<LineForm>) {
    for (const [k, v] of Object.entries(values) as [keyof LineForm, string][]) {
      onChange(k, v)
    }
    setAutofillError(null)
  }

  if (!open) return null

  return (
    <>
    {showDrivePicker && activeDriveFiles.length >= 1 && (
      <ChainedSearchModal
        driveFiles={activeDriveFiles}
        categoryId={selectedCategory?.id}
        canManage={canManage}
        propertyName={propertyName}
        propertyCode={propertyCode}
        savedSequence={selectedCategory?.step_sequence ?? []}
        onClose={() => setShowDrivePicker(false)}
        onSelectRow={handlePickerSelect}
      />
    )}
    <Modal title={title} onClose={onClose}>
      <form onSubmit={onSubmit} className="space-y-3">
        {/* Toggle Ingreso / Gasto */}
        <div className="flex rounded-lg overflow-hidden border border-slate-700">
          <button
            type="button"
            onClick={() => handleTypeChange('income')}
            className={`flex-1 py-2 text-sm font-medium transition-colors ${
              lineType === 'income'
                ? 'bg-emerald-700 text-white'
                : 'bg-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            Ingreso
          </button>
          <button
            type="button"
            onClick={() => handleTypeChange('expense')}
            className={`flex-1 py-2 text-sm font-medium transition-colors ${
              lineType === 'expense'
                ? 'bg-red-700 text-white'
                : 'bg-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            Gasto
          </button>
        </div>

        {/* Categoría + Buscar en Drive */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] text-slate-500 mb-1">Categoría</label>
            <select
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-primary-600 focus:ring-2 focus:ring-primary-500/40"
              value={form.category}
              onChange={(e) => {
                onChange('category', e.target.value)
                if (e.target.value === 'property_management') {
                  onChange('payee', 'Property Management')
                  onChange('memo', 'property_management')
                  if (sectionPeriodStart) onChange('date', sectionPeriodStart)
                }
                if (e.target.value === 'lavanderia') {
                  onChange('payee', 'Laundry')
                  onChange('memo', 'Lavandería')
                }
                setAutofillError(null)
              }}
            >
              <option value="">Sin categoría</option>
              {categories.map((cat) => (
                <option key={cat.slug} value={cat.slug}>{cat.name}</option>
              ))}
            </select>
          </div>
          <div className="flex flex-col">
            <label className="block text-[11px] text-slate-500 mb-1">Buscar en Drive</label>
            <button
              type="button"
              onClick={handleDriveClick}
              disabled={(!canAutofill && !usePickerFlow) || autofillLoading}
              className="flex-1 flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-700 text-primary-300 text-sm font-medium disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              {autofillLoading
                ? <RefreshCw className="w-4 h-4 animate-spin" />
                : <Cloud className="w-4 h-4" />}
              {autofillLoading ? 'Buscando…' : 'Drive'}
            </button>
            {autofillError && <p className="mt-1 text-[11px] text-red-400">{autofillError}</p>}
          </div>
        </div>

        {/* Fecha */}
        <DatePickerField
          label="Fecha"
          value={form.date}
          onChange={(nextValue) => onChange('date', nextValue)}
          minDate={sectionPeriodStart}
          maxDate={sectionPeriodEnd}
        />

        <div>
          <label className="block text-xs text-slate-400 mb-1">Beneficiario / Concepto</label>
          <input
            type="text"
            className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-primary-600"
            placeholder="Ej: CFE, Airbnb…"
            value={form.payee}
            onChange={(e) => onChange('payee', e.target.value)}
          />
        </div>
        <div>
          <label className="block text-xs text-slate-400 mb-1">Notas / Memo</label>
          <input
            type="text"
            className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-primary-600"
            placeholder="Opcional…"
            value={form.memo}
            onChange={(e) => onChange('memo', e.target.value)}
          />
        </div>
        <div>
          <label className="block text-xs text-slate-400 mb-1">Monto</label>
          <input
            type="number"
            step="0.01"
            min="0"
            className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-primary-600"
            value={amountValue === '0' ? '' : amountValue}
            placeholder="0.00"
            onChange={(e) => handleAmountChange(e.target.value)}
          />
        </div>
        {error && <p className="text-xs text-red-400">{error}</p>}
        <div className="flex justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm transition-colors"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={isPending}
            className="px-4 py-2 rounded-lg bg-primary-700 hover:bg-primary-600 text-white text-sm font-medium transition-colors disabled:opacity-50"
          >
            {isPending ? 'Guardando…' : title === 'Agregar línea' ? 'Agregar' : 'Actualizar'}
          </button>
        </div>
      </form>
    </Modal>
    </>
  )
}

export type ConfirmPayload = {
  title: string
  message: string
  confirmLabel: string
  onConfirm: () => Promise<unknown> | void
}

type ConfirmModalProps = {
  open: boolean
  payload: ConfirmPayload | null
  onClose: () => void
}

export function ConfirmModal({ open, payload, onClose }: ConfirmModalProps) {
  const [pending, setPending] = useState(false)

  if (!open || !payload) return null

  const confirmedPayload = payload

  async function handleConfirm() {
    setPending(true)
    try {
      await confirmedPayload.onConfirm()
      onClose()
    } catch {
      // error handled by the mutation's onError
    } finally {
      setPending(false)
    }
  }

  return (
    <Modal title={payload.title} onClose={onClose}>
      <p className="text-sm text-slate-300 mb-4">{payload.message}</p>
      <div className="flex justify-end gap-2">
        <button
          onClick={onClose}
          disabled={pending}
          className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm transition-colors disabled:opacity-50"
        >
          Cancelar
        </button>
        <button
          onClick={handleConfirm}
          disabled={pending}
          className="px-4 py-2 rounded-lg bg-red-700 hover:bg-red-600 text-white text-sm font-medium transition-colors disabled:opacity-50"
        >
          {pending ? `${payload.confirmLabel}…` : payload.confirmLabel}
        </button>
      </div>
    </Modal>
  )
}

type ExchangeRateModalProps = {
  open: boolean
  value: string
  error: string | null
  isPending: boolean
  onClose: () => void
  onChange: (value: string) => void
  onSubmit: (event: React.FormEvent) => void
}

export function ExchangeRateModal({
  open,
  value,
  error,
  isPending,
  onClose,
  onChange,
  onSubmit,
}: ExchangeRateModalProps) {
  if (!open) return null

  return (
    <Modal title="Precio del dolar" onClose={onClose}>
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-200 mb-2">Tipo de cambio USD/MXN *</label>
          <input
            type="number"
            min="0.0001"
            step="0.0001"
            value={value}
            onChange={(event) => onChange(event.target.value)}
            placeholder="Ej: 17.2500"
            className="w-full rounded-xl border border-slate-700 bg-slate-800 px-3 py-2.5 text-sm text-slate-100 transition-all duration-200 ease-out focus:border-primary-600 focus:outline-none focus:ring-2 focus:ring-primary-500/40"
            required
          />
          <p className="mt-1 text-xs text-slate-500">Ingresa cuántos pesos mexicanos vale 1 dólar.</p>
        </div>

        {error && <p className="text-xs text-red-400">{error}</p>}

        <div className="flex justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm transition-colors"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={isPending}
            className="px-4 py-2 rounded-lg bg-primary-700 hover:bg-primary-600 text-white text-sm font-medium transition-colors disabled:opacity-50"
          >
            {isPending ? 'Guardando…' : 'Guardar'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
