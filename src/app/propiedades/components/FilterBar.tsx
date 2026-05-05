'use client'

import { SearchInput } from '@/components/SearchInput'

const INPUT_BASE = 'px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-primary-500'

type Props = {
  search: string
  filterCompany: string
  filterStatus: string
  filterLang: string
  hasFilters: boolean
  onChange: (field: 'search' | 'filterCompany' | 'filterStatus' | 'filterLang', value: string) => void
  onReset: () => void
}

export function FilterBar({ search, filterCompany, filterStatus, filterLang, hasFilters, onChange, onReset }: Props) {
  const input = (field: Parameters<Props['onChange']>[0]) =>
    (e: React.ChangeEvent<HTMLInputElement>) => onChange(field, e.target.value)

  return (
    <div id="propiedades-filtros" className="flex items-center gap-2 mt-3 flex-wrap">
      <SearchInput
        value={search}
        placeholder="Buscar por nombre, código, ciudad…"
        className="w-60"
        onChange={v => onChange('search', v)}
      />
      <input type="text" value={filterCompany} onChange={input('filterCompany')}
        placeholder="Empresa…" className={`${INPUT_BASE} w-32`} />
      <input type="text" value={filterStatus} onChange={input('filterStatus')}
        placeholder="Estado…" className={`${INPUT_BASE} w-28`} />
      <input type="text" value={filterLang} onChange={input('filterLang')}
        placeholder="Idioma…" className={`${INPUT_BASE} w-28`} />
      {hasFilters && (
        <button onClick={onReset}
          className="px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-xs text-slate-400 hover:text-slate-200 transition-colors"
        >
          Limpiar
        </button>
      )}
    </div>
  )
}
