'use client'

import React, { useState } from 'react'
import { Search, X } from 'lucide-react'

interface SearchBarProps {
  onChange: (query: string) => void
  value?: string
  placeholder?: string
  isLoading?: boolean
}

export const SearchBar: React.FC<SearchBarProps> = ({
  onChange,
  value = '',
  placeholder = 'Filtrar archivos por nombre...',
  isLoading = false,
}) => {
  const [internal, setInternal] = useState(value)

  const handleChange = (v: string) => {
    setInternal(v)
    onChange(v)
  }

  return (
    <div className="w-full">
      <div className="relative flex-1">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 pointer-events-none" />
        <input
          type="text"
          placeholder={placeholder}
          value={internal}
          onChange={(e) => handleChange(e.target.value)}
          disabled={isLoading}
          className="input w-full pl-11 pr-10 text-base"
          autoComplete="off"
        />
        {internal && (
          <button
            onClick={() => handleChange('')}
            className="absolute right-4 top-1/2 -translate-y-1/2 p-1 hover:bg-slate-800 rounded-md transition-colors"
            aria-label="Limpiar búsqueda"
          >
            <X className="w-4 h-4 text-slate-400" />
          </button>
        )}
      </div>
    </div>
  )
}
