'use client'

import Link from 'next/link'
import { Building2, ExternalLink, MapPin, Pencil, RefreshCw, Trash2, User, X } from 'lucide-react'
import type { DrawerMode, OwnerOption, Property, PropertyForm } from '../types'
import { COMPANY_COLORS, COMPANY_LABELS, INPUT_CLASS, LABEL_CLASS } from '../constants'

type Props = {
  mode: DrawerMode
  property: Property | null
  form: PropertyForm
  owners: OwnerOption[]
  formError: string
  confirmDelete: boolean
  isSaving: boolean
  isDeleting: boolean
  onClose: () => void
  onEdit: () => void
  onCancelEdit: () => void
  onFieldChange: <K extends keyof PropertyForm>(key: K, value: PropertyForm[K]) => void
  onSave: () => void
  onRequestDelete: () => void
  onConfirmDelete: () => void
  onCancelDelete: () => void
}

export function PropertyDrawer({
  mode, property, form, owners,
  formError, confirmDelete,
  isSaving, isDeleting,
  onClose, onEdit, onCancelEdit,
  onFieldChange, onSave,
  onRequestDelete, onConfirmDelete, onCancelDelete,
}: Props) {
  const isOpen = mode !== null

  return (
    <>
      {/* Backdrop */}
      <div
        id="propiedad-backdrop"
        onClick={onClose}
        className={[
          'absolute inset-0 bg-slate-950/60 transition-opacity duration-300 z-10',
          isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none',
        ].join(' ')}
      />

      {/* Drawer */}
      <div
        id="propiedad-drawer"
        className={[
          'absolute top-0 right-0 h-full w-[420px] bg-slate-900 border-l border-slate-800 z-20',
          'flex flex-col shadow-2xl transition-transform duration-300 ease-in-out',
          isOpen ? 'translate-x-0' : 'translate-x-full',
        ].join(' ')}
      >
        {isOpen && (
          <>
            <DrawerHeader
              mode={mode} property={property}
              onClose={onClose} onEdit={onEdit}
            />
            {mode === 'view' && property && (
              <DrawerView property={property} />
            )}
            {(mode === 'create' || mode === 'edit') && (
              <DrawerForm
                mode={mode} form={form} owners={owners}
                formError={formError} confirmDelete={confirmDelete}
                isSaving={isSaving} isDeleting={isDeleting}
                property={property}
                onFieldChange={onFieldChange}
                onSave={onSave}
                onCancelEdit={onCancelEdit}
                onRequestDelete={onRequestDelete}
                onConfirmDelete={onConfirmDelete}
                onCancelDelete={onCancelDelete}
              />
            )}
          </>
        )}
      </div>
    </>
  )
}

// ── DrawerHeader ──────────────────────────────────────────────────────────────

function DrawerHeader({ mode, property, onClose, onEdit }: {
  mode: DrawerMode
  property: Property | null
  onClose: () => void
  onEdit: () => void
}) {
  return (
    <div id="propiedad-drawer-header" className="flex items-center justify-between px-5 py-4 border-b border-slate-800 flex-shrink-0">
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center flex-shrink-0">
          <Building2 className="w-4 h-4 text-slate-400" />
        </div>
        <div className="min-w-0">
          {mode === 'view' && property ? (
            <>
              <p className="text-sm font-semibold text-slate-100 font-mono truncate">{property.name}</p>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className={`text-xs px-1.5 py-0.5 rounded border ${COMPANY_COLORS[property.company]}`}>
                  {COMPANY_LABELS[property.company]}
                </span>
                <span className={`text-xs px-1.5 py-0.5 rounded font-medium ${property.is_active ? 'bg-green-900/40 text-green-400' : 'bg-slate-800 text-slate-500'}`}>
                  {property.is_active ? 'Activa' : 'Inactiva'}
                </span>
              </div>
            </>
          ) : (
            <p className="text-sm font-semibold text-slate-100">
              {mode === 'create' ? 'Nueva propiedad' : 'Editar propiedad'}
            </p>
          )}
        </div>
      </div>
      <div className="flex items-center gap-1 flex-shrink-0">
        {mode === 'view' && property && (
          <button onClick={onEdit}
            className="w-7 h-7 flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-200 hover:bg-slate-800 transition-colors"
            title="Editar"
          >
            <Pencil className="w-3.5 h-3.5" />
          </button>
        )}
        <button onClick={onClose}
          className="w-7 h-7 flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-200 hover:bg-slate-800 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}

// ── DrawerView ────────────────────────────────────────────────────────────────

function DrawerView({ property }: { property: Property }) {
  return (
    <div id="propiedad-drawer-body" className="flex-1 overflow-y-auto p-5 space-y-6">

      {/* Codes */}
      <div id="propiedad-drawer-codigos">
        <p className="text-xs text-slate-600 uppercase tracking-wider font-semibold mb-3">Códigos</p>
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-slate-800/50 rounded-lg p-3">
            <p className="text-xs text-slate-500 mb-1">ID</p>
            <p className="text-xs text-slate-300 font-mono">{property.property_id || '—'}</p>
          </div>
          <div className="bg-slate-800/50 rounded-lg p-3">
            <p className="text-xs text-slate-500 mb-1">NOM Code</p>
            <p className="text-xs text-slate-300 font-mono">{property.nom_code || '—'}</p>
          </div>
        </div>
        {property.reservation_code && (
          <div className="bg-slate-800/50 rounded-lg p-3 mt-3">
            <p className="text-xs text-slate-500 mb-1">Código de reserva</p>
            <p className="text-xs text-slate-300 font-mono break-all">{property.reservation_code}</p>
          </div>
        )}
      </div>

      {/* Location */}
      {(property.city || property.address || property.maps_link) && (
        <div id="propiedad-drawer-ubicacion">
          <p className="text-xs text-slate-600 uppercase tracking-wider font-semibold mb-3">Ubicación</p>
          <div className="space-y-3">
            {property.city && (
              <div className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-slate-500 flex-shrink-0" />
                <span className="text-xs text-slate-300">{property.city}</span>
              </div>
            )}
            {property.address && (
              <p className="text-xs text-slate-400 leading-relaxed pl-5">{property.address}</p>
            )}
            {property.maps_link && (
              <a href={property.maps_link} target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs text-primary-400 hover:text-primary-300 transition-colors pl-5"
              >
                Ver en Google Maps <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>
        </div>
      )}

      {/* Owner */}
      {property.owner_name ? (
        <div id="propiedad-drawer-propietario">
          <p className="text-xs text-slate-500 mb-2 uppercase tracking-wider font-semibold">Propietario</p>
          <Link
            href={`/propietarios?id=${property.owner_id}`}
            className="flex items-center gap-3 p-3 rounded-lg bg-slate-800/60 border border-slate-700/40 hover:bg-slate-700/60 hover:border-slate-600/60 transition-colors group"
          >
            <div className="w-8 h-8 rounded-lg bg-slate-700 flex items-center justify-center flex-shrink-0">
              <User className="w-4 h-4 text-slate-400" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-slate-200">{property.owner_name}</p>
              {property.owner_language && (
                <p className="text-xs text-slate-500">
                  {property.owner_language === 'es' ? 'Español' : 'Inglés'}
                </p>
              )}
            </div>
            <ExternalLink className="w-3 h-3 text-slate-600 group-hover:text-slate-400 flex-shrink-0 transition-colors" />
          </Link>
        </div>
      ) : (
        <div className="p-3 rounded-lg bg-slate-800/40 border border-slate-700/30">
          <p className="text-xs text-slate-500">Sin propietario asignado</p>
        </div>
      )}
    </div>
  )
}

// ── DrawerForm ────────────────────────────────────────────────────────────────

type FormProps = {
  mode: 'create' | 'edit'
  form: PropertyForm
  owners: OwnerOption[]
  formError: string
  confirmDelete: boolean
  isSaving: boolean
  isDeleting: boolean
  property: Property | null
  onFieldChange: <K extends keyof PropertyForm>(key: K, value: PropertyForm[K]) => void
  onSave: () => void
  onCancelEdit: () => void
  onRequestDelete: () => void
  onConfirmDelete: () => void
  onCancelDelete: () => void
}

function DrawerForm({
  mode, form, owners,
  formError, confirmDelete,
  isSaving, isDeleting, property,
  onFieldChange, onSave, onCancelEdit,
  onRequestDelete, onConfirmDelete, onCancelDelete,
}: FormProps) {
  const field = <K extends keyof PropertyForm>(key: K) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      onFieldChange(key, e.target.value as PropertyForm[K])

  return (
    <div id="propiedad-drawer-form" className="flex-1 overflow-y-auto p-5 space-y-4">

      <div>
        <label className={LABEL_CLASS}>Nombre <span className="text-red-400">*</span></label>
        <input type="text" value={form.name} onChange={field('name')}
          placeholder="Ej: PALMARA 77" className={INPUT_CLASS} />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={LABEL_CLASS}>Empresa <span className="text-red-400">*</span></label>
          <select value={form.company} onChange={e => onFieldChange('company', e.target.value as 'vimex' | 'stella')}
            className={INPUT_CLASS}>
            <option value="vimex">Vimex</option>
            <option value="stella">Stella</option>
          </select>
        </div>
        <div>
          <label className={LABEL_CLASS}>Estado</label>
          <select value={form.is_active ? 'activa' : 'inactiva'}
            onChange={e => onFieldChange('is_active', e.target.value === 'activa')}
            className={INPUT_CLASS}>
            <option value="activa">Activa</option>
            <option value="inactiva">Inactiva</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={LABEL_CLASS}>ID</label>
          <input type="text" value={form.property_id} onChange={field('property_id')}
            placeholder="Ej: A23007" className={INPUT_CLASS} />
        </div>
        <div>
          <label className={LABEL_CLASS}>NOM Code</label>
          <input type="text" value={form.nom_code} onChange={field('nom_code')}
            placeholder="Ej: PALM77" className={INPUT_CLASS} />
        </div>
      </div>

      <div>
        <label className={LABEL_CLASS}>Código de reserva</label>
        <input type="text" value={form.reservation_code} onChange={field('reservation_code')}
          placeholder="Ej: A23007-PDC-PALM77" className={INPUT_CLASS} />
      </div>

      <div>
        <label className={LABEL_CLASS}>Ciudad</label>
        <input type="text" value={form.city} onChange={field('city')}
          placeholder="Ej: Playa del Carmen" className={INPUT_CLASS} />
      </div>

      <div>
        <label className={LABEL_CLASS}>Dirección</label>
        <textarea value={form.address} onChange={field('address')}
          placeholder="Calle y número…" rows={2}
          className={`${INPUT_CLASS} resize-none`} />
      </div>

      <div>
        <label className={LABEL_CLASS}>Link Google Maps</label>
        <input type="url" value={form.maps_link} onChange={field('maps_link')}
          placeholder="https://maps.google.com/…" className={INPUT_CLASS} />
      </div>

      <div>
        <label className={LABEL_CLASS}>Propietario</label>
        <select value={form.owner}
          onChange={e => onFieldChange('owner', e.target.value ? Number(e.target.value) : '')}
          className={INPUT_CLASS}>
          <option value="">— Sin propietario —</option>
          {owners.map(o => <option key={o.id} value={o.id}>{o.name}</option>)}
        </select>
      </div>

      {formError && (
        <p className="text-xs text-red-400 bg-red-900/20 border border-red-800/30 rounded-lg px-3 py-2">
          {formError}
        </p>
      )}

      <div className="flex gap-2 pt-2">
        <button
          onClick={onSave}
          disabled={isSaving || !form.name.trim()}
          className="flex-1 flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-primary-700 hover:bg-primary-600 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-medium transition-colors"
        >
          {isSaving
            ? <><RefreshCw className="w-3.5 h-3.5 animate-spin" />Guardando…</>
            : mode === 'create' ? 'Crear propiedad' : 'Guardar cambios'}
        </button>
        <button
          onClick={onCancelEdit}
          className="px-4 py-2 rounded-lg bg-slate-800 border border-slate-700 text-slate-300 text-xs font-medium hover:bg-slate-700 transition-colors"
        >
          Cancelar
        </button>
      </div>

      {mode === 'edit' && property && (
        <div className="pt-2 border-t border-slate-800">
          {!confirmDelete ? (
            <button onClick={onRequestDelete}
              className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-red-400 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" /> Eliminar propiedad
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <p className="text-xs text-slate-400 flex-1">¿Confirmar eliminación?</p>
              <button onClick={onConfirmDelete} disabled={isDeleting}
                className="px-3 py-1.5 rounded-lg bg-red-800/60 hover:bg-red-700 text-red-300 text-xs font-medium transition-colors disabled:opacity-50"
              >
                {isDeleting ? 'Eliminando…' : 'Sí, eliminar'}
              </button>
              <button onClick={onCancelDelete}
                className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-400 text-xs hover:bg-slate-700 transition-colors"
              >
                No
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
