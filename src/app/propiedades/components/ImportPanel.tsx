'use client'

import { RefreshCw } from 'lucide-react'

type DriveFile = { id: string; name: string }

type Props = {
  driveFiles: DriveFile[]
  fileId: string
  company: 'vimex' | 'stella'
  isPending: boolean
  isSuccess: boolean
  isError: boolean
  result?: { imported: number; skipped: number }
  errorMessage?: string
  onFileChange: (id: string) => void
  onCompanyChange: (company: 'vimex' | 'stella') => void
  onImport: () => void
}

export function ImportPanel({
  driveFiles, fileId, company,
  isPending, isSuccess, isError, result, errorMessage,
  onFileChange, onCompanyChange, onImport,
}: Props) {
  const select = 'bg-slate-900 border border-slate-700 text-slate-200 text-xs rounded-lg px-3 py-2 focus:outline-none focus:border-primary-500'

  return (
    <div className="mt-4 p-4 rounded-xl border border-slate-700 bg-slate-800/50 space-y-3">
      <p className="text-xs text-slate-300 font-medium">
        Importar propiedades desde encabezados de un archivo de Drive
      </p>
      <div className="flex gap-2 flex-wrap">
        <select value={fileId} onChange={e => onFileChange(e.target.value)}
          className={`flex-1 min-w-48 ${select}`}
        >
          <option value="">— Selecciona un archivo —</option>
          {driveFiles.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
        </select>
        <select value={company} onChange={e => onCompanyChange(e.target.value as 'vimex' | 'stella')}
          className={select}
        >
          <option value="vimex">Vimex</option>
          <option value="stella">Stella</option>
        </select>
        <button
          disabled={!fileId || isPending}
          onClick={onImport}
          className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary-700 hover:bg-primary-600 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-medium transition-colors"
        >
          {isPending
            ? <><RefreshCw className="w-3.5 h-3.5 animate-spin" />Importando…</>
            : 'Importar encabezados'}
        </button>
      </div>
      {isSuccess && result && (
        <p className="text-xs text-green-400">
          ✓ {result.imported} importadas, {result.skipped} ya existían.
        </p>
      )}
      {isError && (
        <p className="text-xs text-red-400">Error: {errorMessage ?? 'Error desconocido'}</p>
      )}
    </div>
  )
}
