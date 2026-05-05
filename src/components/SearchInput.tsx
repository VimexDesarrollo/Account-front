'use client'

import { Search } from 'lucide-react'

type Props = {
  value: string
  placeholder?: string
  className?: string
  onChange: (value: string) => void
}

export function SearchInput({ value, placeholder = 'Buscar…', className = '', onChange }: Props) {
  return (
    <div className="relative">
      <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500 pointer-events-none" />
      <input
        type="text"
        value={value}
        placeholder={placeholder}
        onChange={e => onChange(e.target.value)}
        className={[
          'pl-8 pr-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700',
          'text-xs text-slate-200 placeholder-slate-500',
          'focus:outline-none focus:border-primary-500',
          className,
        ].join(' ')}
      />
    </div>
  )
}
