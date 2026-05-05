import { createColumnHelper } from '@tanstack/react-table'
import { COMPANY_COLORS, COMPANY_LABELS } from '../constants'
import type { Property } from '../types'

const ch = createColumnHelper<Property>()

export const DEFAULT_PROPERTY_ORDER = [
  'company', 'prop_id', 'name', 'nom_code', 'city', 'owner_name', 'language', 'status',
] as const

export const propertyColumns = [
  ch.accessor('company', {
    id: 'company',
    header: 'Empresa',
    size: 90, minSize: 70,
    cell: info => {
      const company = info.getValue()
      return (
        <span className={`text-xs px-1.5 py-0.5 rounded border ${COMPANY_COLORS[company]}`}>
          {COMPANY_LABELS[company]}
        </span>
      )
    },
  }),
  ch.accessor('property_id', {
    id: 'prop_id',
    header: 'ID',
    size: 160, minSize: 100,
    cell: info => (
      <span className="text-slate-500 font-mono">{info.getValue() || '—'}</span>
    ),
  }),
  ch.accessor('name', {
    id: 'name',
    header: 'Propiedad',
    size: 200, minSize: 120,
    cell: info => (
      <span className="text-slate-200 font-mono">{info.getValue()}</span>
    ),
  }),
  ch.accessor('nom_code', {
    id: 'nom_code',
    header: 'NOM Code',
    size: 110, minSize: 80,
    cell: info => (
      <span className="text-slate-500 font-mono">{info.getValue() || '—'}</span>
    ),
  }),
  ch.accessor('city', {
    id: 'city',
    header: 'Ciudad',
    size: 110, minSize: 80,
    cell: info => (
      <span className="text-slate-500">
        {info.getValue() || <span className="text-slate-700">—</span>}
      </span>
    ),
  }),
  ch.accessor('owner_name', {
    id: 'owner_name',
    header: 'Propietario',
    size: 160, minSize: 100,
    cell: info => (
      <span className="text-slate-400">
        {info.getValue() ?? <span className="text-slate-600">Sin propietario</span>}
      </span>
    ),
  }),
  ch.accessor('owner_language', {
    id: 'language',
    header: 'Idioma',
    size: 80, minSize: 60,
    cell: info => {
      const lang = info.getValue()
      return lang
        ? <span className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-400">{lang === 'es' ? 'ES' : 'EN'}</span>
        : <span className="text-slate-600">—</span>
    },
  }),
  ch.accessor('is_active', {
    id: 'status',
    header: 'Estado',
    size: 90, minSize: 70,
    cell: info => {
      const active = info.getValue()
      return (
        <span className={`px-1.5 py-0.5 rounded text-xs font-medium ${active ? 'bg-green-900/40 text-green-400' : 'bg-slate-800 text-slate-500'}`}>
          {active ? 'Activa' : 'Inactiva'}
        </span>
      )
    },
  }),
]
