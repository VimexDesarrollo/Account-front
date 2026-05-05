'use client'

import Link from 'next/link'
import { Edit2, ExternalLink, User, X } from 'lucide-react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { ownersApi } from '@/lib/services'
import { ConfirmSaveModal } from '@/components/ConfirmSaveModal'
import { useEditMode } from '@/components/useEditMode'
import { COMPANY_COLORS, COMPANY_LABELS } from '../constants'
import type { Owner } from '../types'
import { formatPhone, getLanguageLabel } from '../utils'

type OwnerDrawerProps = {
  owner: Owner | null
  onClose: () => void
}

const FIELD_LABELS: Record<string, string> = {
  email: 'Correo electrónico',
  telefono: 'Teléfono',
  nacionalidad: 'Nacionalidad',
  rfc: 'RFC',
}

export function OwnerDrawer({ owner, onClose }: OwnerDrawerProps) {
  return (
    <>
      <div
        id="propietario-backdrop"
        onClick={onClose}
        className={[
          'absolute inset-0 bg-slate-950/60 transition-opacity duration-300 z-10',
          owner ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none',
        ].join(' ')}
      />
      <div
        id="propietario-drawer"
        className={[
          'absolute top-0 right-0 h-full w-96 bg-slate-900 border-l border-slate-800 z-20',
          'flex flex-col shadow-2xl transition-transform duration-300 ease-in-out',
          owner ? 'translate-x-0' : 'translate-x-full',
        ].join(' ')}
      >
        {owner && <DrawerContent owner={owner} onClose={onClose} />}
      </div>
    </>
  )
}

function DrawerContent({ owner, onClose }: { owner: Owner; onClose: () => void }) {
  const queryClient = useQueryClient()

  const em = useEditMode(() => ({
    email: owner.email,
    telefono: owner.telefono,
    nacionalidad: owner.nacionalidad,
    rfc: owner.rfc,
  }))

  const { mutate, isPending } = useMutation({
    mutationFn: (data: Record<string, string>) => ownersApi.update(owner.id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['owners'] })
      em.finishSave()
    },
  })

  function confirmSave() {
    const payload = Object.fromEntries(em.changedFields.map(k => [k, (em.draft as Record<string, string>)[k]]))
    mutate(payload)
  }

  const inputCls = 'w-full bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-primary-500'

  return (
    <>
      {/* Header */}
      <div id="propietario-drawer-header" className="flex items-center justify-between px-5 py-4 border-b border-slate-800 flex-shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center flex-shrink-0">
            <User className="w-4 h-4 text-slate-400" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-slate-100 truncate">{owner.name}</p>
            {owner.language && (
              <p className="text-xs text-slate-500">{getLanguageLabel(owner.language)}</p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          {em.editing ? (
            <>
              <button onClick={em.cancelEdit} className="px-3 py-1.5 rounded-lg text-xs bg-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-700 border border-slate-700 transition-colors">
                Cancelar
              </button>
              <button onClick={em.requestSave} className="px-3 py-1.5 rounded-lg text-xs bg-primary-700 text-white hover:bg-primary-600 transition-colors">
                Guardar
              </button>
            </>
          ) : (
            <button onClick={em.startEdit} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs bg-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-700 border border-slate-700 transition-colors">
              <Edit2 className="w-3 h-3" />
              Editar
            </button>
          )}
          <button onClick={onClose} className="w-7 h-7 flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-200 hover:bg-slate-800 transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Body */}
      <div id="propietario-drawer-body" className="flex-1 overflow-y-auto p-5 space-y-4">
        {em.noChangesMsg && (
          <p className="text-xs text-slate-400 bg-slate-800 rounded-lg px-3 py-2">Sin cambios detectados.</p>
        )}

        {(['email', 'telefono', 'nacionalidad', 'rfc'] as const).map(field => (
          <div key={field}>
            <p className="text-xs text-slate-500 mb-1.5 uppercase tracking-wider font-semibold">
              {FIELD_LABELS[field]}
            </p>
            {em.editing ? (
              <input
                value={em.draft[field]}
                onChange={e => em.setField(field, e.target.value)}
                placeholder={field === 'telefono' ? 'Ej: +52 984 123 4567' : field === 'rfc' ? 'Ej: GARJ801231ABC' : ''}
                className={field === 'rfc' ? `${inputCls} font-mono` : inputCls}
              />
            ) : (
              <p className={`text-xs text-slate-300 ${field === 'rfc' ? 'font-mono' : ''}`}>
                {field === 'telefono'
                  ? (formatPhone(owner.telefono) || owner.telefono || <span className="text-slate-600 italic font-sans">Sin teléfono</span>)
                  : (owner[field] || <span className="text-slate-600 italic">Sin {FIELD_LABELS[field].toLowerCase()}</span>)
                }
              </p>
            )}
          </div>
        ))}

        {owner.notes && (
          <div className="p-3 rounded-lg bg-amber-900/20 border border-amber-800/30">
            <p className="text-xs text-amber-400 leading-relaxed">{owner.notes}</p>
          </div>
        )}

        <div id="propietario-drawer-propiedades">
          <p className="text-xs text-slate-500 mb-2 uppercase tracking-wider font-semibold">
            Propiedades ({owner.properties.length})
          </p>
          <div className="space-y-1.5">
            {owner.properties.map(property => (
              <Link
                key={property.id}
                href={`/propiedades?id=${property.id}`}
                className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-800/60 border border-slate-700/40 hover:bg-slate-700/60 hover:border-slate-600/60 transition-colors group"
              >
                <span className={`text-xs px-1.5 py-0.5 rounded border flex-shrink-0 ${COMPANY_COLORS[property.company]}`}>
                  {COMPANY_LABELS[property.company]}
                </span>
                <span className="text-xs text-slate-200 font-mono truncate">{property.name}</span>
                {property.nom_code && (
                  <span className="text-xs text-slate-500 font-mono ml-auto flex-shrink-0">{property.nom_code}</span>
                )}
                <ExternalLink className="w-3 h-3 text-slate-600 group-hover:text-slate-400 flex-shrink-0 transition-colors" />
              </Link>
            ))}
          </div>
        </div>
      </div>

      {em.showConfirm && (
        <ConfirmSaveModal
          title="¿Guardar cambios?"
          subtitle={owner.name}
          changedFields={em.changedFields}
          labels={FIELD_LABELS}
          original={em.original}
          draft={em.draft}
          formatValue={(f, v) => f === 'telefono' ? (formatPhone(v) || v || '—') : (v || '—')}
          isPending={isPending}
          onConfirm={confirmSave}
          onClose={em.closeConfirm}
        />
      )}
    </>
  )
}
