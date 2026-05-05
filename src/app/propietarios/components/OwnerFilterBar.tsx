'use client'

import { SearchInput } from '@/components/SearchInput'

const INPUT_BASE = 'px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-primary-500'

type Props = {
  search: string
  filterLang: string
  hasFilters: boolean
  onChange: (field: 'search' | 'filterLang', value: string) => void
  onReset: () => void
}

export function OwnerFilterBar({ search, filterLang, hasFilters, onChange, onReset }: Props) {
  return (
    <div id="propietarios-filtros" className="flex items-center gap-2 mt-3 flex-wrap">
      <SearchInput
        value={search}
        placeholder="Buscar por nombre, correo, RFC…"
        className="w-64"
        onChange={v => onChange('search', v)}
      />
      <select
        value={filterLang}
        onChange={e => onChange('filterLang', e.target.value)}
        className={`${INPUT_BASE} w-32`}
      >
        <option value="">Idioma</option>
        <option value="es">Español</option>
        <option value="en">Inglés</option>
      </select>
      {hasFilters && (
        <button
          onClick={onReset}
          className="px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-xs text-slate-400 hover:text-slate-200 transition-colors"
        >
          Limpiar
        </button>
      )}
    </div>
  )
}
