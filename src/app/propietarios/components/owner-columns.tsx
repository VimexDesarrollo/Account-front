import { createColumnHelper } from '@tanstack/react-table'
import { COMPANY_COLORS, COMPANY_LABELS, LANGUAGE_LABELS } from '../constants'
import type { Owner } from '../types'
import { formatPhone } from '../utils'

const ch = createColumnHelper<Owner>()

export const DEFAULT_OWNER_ORDER = [
  'name', 'empresa', 'email', 'telefono', 'nacionalidad', 'rfc', 'language', 'properties',
] as const

export const ownerColumns = [
  ch.accessor('name', {
    id: 'name',
    header: 'Propietario',
    size: 200, minSize: 120,
    cell: info => {
      const owner = info.row.original
      return (
        <span className="text-slate-200">
          {owner.name}
          {owner.notes && (
            <span className="ml-1.5 text-amber-500" title={owner.notes}>!</span>
          )}
        </span>
      )
    },
  }),
  ch.display({
    id: 'empresa',
    header: 'Empresa',
    size: 100, minSize: 80,
    cell: info => {
      const companies = [...new Set(info.row.original.properties.map(p => p.company))]
      return (
        <div className="flex gap-1">
          {companies.map(company => (
            <span
              key={company}
              className={`text-xs px-1.5 py-0.5 rounded border ${COMPANY_COLORS[company] ?? 'bg-slate-800 text-slate-400 border-slate-700'}`}
            >
              {COMPANY_LABELS[company] ?? company}
            </span>
          ))}
        </div>
      )
    },
  }),
  ch.accessor('email', {
    id: 'email',
    header: 'Correo',
    size: 200, minSize: 100,
    cell: info => (
      <span className="text-slate-500 truncate block">
        {info.getValue() || '—'}
      </span>
    ),
  }),
  ch.accessor('telefono', {
    id: 'telefono',
    header: 'Teléfono',
    size: 140, minSize: 80,
    cell: info => (
      <span className="font-mono text-slate-400">
        {formatPhone(info.getValue()) || <span className="text-slate-700">—</span>}
      </span>
    ),
  }),
  ch.accessor('nacionalidad', {
    id: 'nacionalidad',
    header: 'Nacionalidad',
    size: 130, minSize: 80,
    cell: info => (
      <span className="text-slate-400">
        {info.getValue() || <span className="text-slate-700">—</span>}
      </span>
    ),
  }),
  ch.accessor('rfc', {
    id: 'rfc',
    header: 'RFC',
    size: 120, minSize: 80,
    cell: info => (
      <span className="font-mono text-slate-400">
        {info.getValue() || <span className="text-slate-700">—</span>}
      </span>
    ),
  }),
  ch.accessor('language', {
    id: 'language',
    header: 'Idioma',
    size: 80, minSize: 60,
    cell: info => {
      const lang = info.getValue()
      return lang
        ? <span className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-400">{LANGUAGE_LABELS[lang] ?? lang}</span>
        : <span className="text-slate-600">—</span>
    },
  }),
  ch.display({
    id: 'properties',
    header: 'Props.',
    size: 70, minSize: 50,
    cell: info => (
      <span className="text-slate-400">{info.row.original.properties.length}</span>
    ),
  }),
]
