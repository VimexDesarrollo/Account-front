'use client'

import { useEffect, useRef, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  AlertTriangle,
  Check,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  Search,
  X,
} from 'lucide-react'

import {
  ownersApi,
  spreadsheetsApi,
  type ApplyChange,
  type ExactMatch,
  type FieldMapping,
  type FuzzyMatch,
  type SyncPreviewResult,
} from '@/lib/services'

// ── types ────────────────────────────────────────────────────────────────────

type Step = 'file' | 'mapping' | 'preview' | 'done'

type ColumnRole =
  | ''
  | 'id:email'
  | 'id:property_code'
  | 'id:name'
  | 'field:telefono'
  | 'field:nacionalidad'
  | 'field:language'
  | 'field:rfc'

interface ColumnAssignment {
  [colLetter: string]: ColumnRole
}

const ROLE_OPTIONS: { value: ColumnRole; label: string }[] = [
  { value: '', label: '— Ignorar' },
  { value: 'id:email', label: 'Identificador → Email' },
  { value: 'id:property_code', label: 'Identificador → Código de propiedad' },
  { value: 'id:name', label: 'Identificador → Nombre (fuzzy)' },
  { value: 'field:telefono', label: 'Importar → Teléfono' },
  { value: 'field:nacionalidad', label: 'Importar → Nacionalidad' },
  { value: 'field:language', label: 'Importar → Idioma' },
  { value: 'field:rfc', label: 'Importar → RFC' },
]

function colIndexToLetter(i: number): string {
  let s = ''
  let n = i + 1
  while (n > 0) {
    const r = (n - 1) % 26
    s = String.fromCharCode(65 + r) + s
    n = Math.floor((n - 1) / 26)
  }
  return s
}

// ── sub-components ───────────────────────────────────────────────────────────

function Spinner() {
  return <RefreshCw className="w-4 h-4 text-slate-400 animate-spin" />
}

function Section({
  title,
  count,
  color,
  children,
  defaultOpen = false,
}: {
  title: string
  count: number
  color: string
  children: React.ReactNode
  defaultOpen?: boolean
}) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className="border border-slate-700 rounded-xl overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between px-4 py-2.5 bg-slate-800 hover:bg-slate-750 transition-colors"
      >
        <span className={`text-xs font-semibold ${color}`}>
          {title} <span className="font-normal text-slate-400">({count})</span>
        </span>
        {open ? <ChevronUp className="w-3 h-3 text-slate-500" /> : <ChevronDown className="w-3 h-3 text-slate-500" />}
      </button>
      {open && <div className="p-3">{children}</div>}
    </div>
  )
}

// ── Step 1: file picker ───────────────────────────────────────────────────────

function StepFile({
  initialFileId,
  initialFileName,
  onSelect,
}: {
  initialFileId: string | null
  initialFileName: string | null
  onSelect: (id: string, name: string) => void
}) {
  const [query, setQuery] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [selectedId, setSelectedId] = useState(initialFileId)
  const [selectedName, setSelectedName] = useState(initialFileName)

  function handleQueryChange(v: string) {
    setQuery(v)
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => setDebouncedQuery(v), 350)
  }

  const { data: files, isFetching } = useQuery({
    queryKey: ['sync-file-search', debouncedQuery],
    queryFn: () => spreadsheetsApi.list(debouncedQuery || undefined),
    enabled: true,
    staleTime: 30_000,
  })

  function select(id: string, name: string) {
    setSelectedId(id)
    setSelectedName(name)
    onSelect(id, name)
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
        <input
          type="text"
          placeholder="Buscar archivo en Drive…"
          value={query}
          onChange={e => handleQueryChange(e.target.value)}
          className="w-full bg-slate-800 border border-slate-700 rounded-xl pl-9 pr-3 py-2 text-sm text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-primary-600"
        />
        {isFetching && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2">
            <Spinner />
          </div>
        )}
      </div>

      {selectedId && selectedName && (
        <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-primary-900/20 border border-primary-700/40">
          <Check className="w-3.5 h-3.5 text-primary-400 flex-shrink-0" />
          <span className="text-xs text-primary-300 truncate">{selectedName}</span>
          <button
            type="button"
            onClick={() => { setSelectedId(null); setSelectedName(null) }}
            className="ml-auto text-slate-500 hover:text-slate-300"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      )}

      <div className="flex flex-col gap-1 max-h-64 overflow-y-auto">
        {files?.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => select(f.id, f.name)}
            className={[
              'flex items-center gap-2 px-3 py-2 rounded-lg text-left text-xs transition-colors',
              selectedId === f.id
                ? 'bg-primary-700/20 text-primary-300 border border-primary-700/40'
                : 'text-slate-300 hover:bg-slate-800',
            ].join(' ')}
          >
            <span className="truncate">{f.name}</span>
          </button>
        ))}
        {files?.length === 0 && !isFetching && (
          <p className="text-xs text-slate-500 text-center py-4">Sin resultados</p>
        )}
      </div>
    </div>
  )
}

// ── Step 2: column mapping ────────────────────────────────────────────────────

function StepMapping({
  fileId,
  initialAssignments,
  onConfirm,
}: {
  fileId: string
  initialAssignments: ColumnAssignment
  onConfirm: (assignments: ColumnAssignment) => void
}) {
  const [assignments, setAssignments] = useState<ColumnAssignment>(initialAssignments)

  const { data, isLoading, isError } = useQuery({
    queryKey: ['sync-sheet-rows', fileId],
    queryFn: () => spreadsheetsApi.rows(fileId),
    staleTime: 60_000,
  })

  const firstSheet = data?.sheets?.[0]
  const previewRows = firstSheet?.rows?.slice(0, 3) ?? []

  // Derive column letters from preview row length
  const numCols = Math.max(...previewRows.map(r => r.length), 0)
  const colLetters = Array.from({ length: numCols }, (_, i) => colIndexToLetter(i))

  function setRole(col: string, role: ColumnRole) {
    setAssignments(prev => {
      const next = { ...prev }
      // If this role is an identifier, clear any other identifier role (only one allowed)
      if (role.startsWith('id:')) {
        for (const k of Object.keys(next)) {
          if (next[k].startsWith('id:')) delete next[k]
        }
      }
      if (role === '') {
        delete next[col]
      } else {
        next[col] = role
      }
      return next
    })
  }

  const hasIdentifier = Object.values(assignments).some(r => r.startsWith('id:'))
  const hasField = Object.values(assignments).some(r => r.startsWith('field:'))
  const canContinue = hasIdentifier && hasField

  if (isLoading) return (
    <div className="flex items-center justify-center h-32">
      <Spinner />
    </div>
  )

  if (isError || !firstSheet) return (
    <div className="text-center text-xs text-red-400 py-8">
      <AlertTriangle className="w-5 h-5 mx-auto mb-2" />
      No se pudo leer el archivo. Verifica que tengas acceso.
    </div>
  )

  return (
    <div className="flex flex-col gap-4">
      <p className="text-xs text-slate-400">
        Asigna el rol de cada columna. Solo puede haber un identificador.
      </p>

      <div className="overflow-x-auto">
        <table className="text-xs w-full">
          <thead>
            <tr className="border-b border-slate-700">
              <th className="px-2 py-1.5 text-left text-slate-400 font-medium">Col</th>
              {previewRows.map((_, i) => (
                <th key={i} className="px-2 py-1.5 text-left text-slate-500 font-normal">Fila {i + 1}</th>
              ))}
              <th className="px-2 py-1.5 text-left text-slate-400 font-medium">Rol</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {colLetters.map(col => {
              const colIdx = col.charCodeAt(0) - 65
              return (
                <tr key={col} className={assignments[col] ? 'bg-slate-800/40' : ''}>
                  <td className="px-2 py-1.5 font-mono text-slate-400 font-semibold">{col}</td>
                  {previewRows.map((row, ri) => (
                    <td key={ri} className="px-2 py-1.5 text-slate-300 max-w-[140px] truncate">
                      {row[colIdx] || <span className="text-slate-700">—</span>}
                    </td>
                  ))}
                  <td className="px-2 py-1.5">
                    <select
                      value={assignments[col] ?? ''}
                      onChange={e => setRole(col, e.target.value as ColumnRole)}
                      className="bg-slate-800 border border-slate-700 rounded-lg px-2 py-1 text-xs text-slate-200 focus:outline-none focus:border-primary-600 min-w-[200px]"
                    >
                      {ROLE_OPTIONS.map(opt => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                      ))}
                    </select>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {!canContinue && (
        <p className="text-xs text-amber-400 flex items-center gap-1.5">
          <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0" />
          Selecciona al menos un identificador y un campo a importar.
        </p>
      )}

      <div className="flex justify-end">
        <button
          type="button"
          disabled={!canContinue}
          onClick={() => onConfirm(assignments)}
          className="px-4 py-2 rounded-xl text-xs bg-primary-700 text-white hover:bg-primary-600 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Vista previa →
        </button>
      </div>
    </div>
  )
}

// ── Step 3: preview ───────────────────────────────────────────────────────────

function StepPreview({
  preview,
  onApply,
  isApplying,
}: {
  preview: SyncPreviewResult
  onApply: (changes: ApplyChange[]) => void
  isApplying: boolean
}) {
  // Track which exact matches are checked
  const [checked, setChecked] = useState<Set<number>>(() =>
    new Set(preview.exact_matches.map(m => m.row_index))
  )
  // Track selected owner for each fuzzy match (null = ignore)
  const [fuzzySelections, setFuzzySelections] = useState<Record<number, number | null>>({})

  function toggleExact(rowIndex: number) {
    setChecked(prev => {
      const next = new Set(prev)
      if (next.has(rowIndex)) next.delete(rowIndex)
      else next.add(rowIndex)
      return next
    })
  }

  function buildChanges(): ApplyChange[] {
    const changes: ApplyChange[] = []

    // Exact
    for (const m of preview.exact_matches) {
      if (!checked.has(m.row_index)) continue
      const updates: Record<string, string> = {}
      for (const c of m.changes) updates[c.field] = c.incoming
      changes.push({ owner_id: m.owner.id, updates })
    }

    // Fuzzy
    for (const m of preview.fuzzy_matches) {
      const selectedOwnerId = fuzzySelections[m.row_index]
      if (selectedOwnerId == null) continue
      const ownerIdx = m.suggestions.findIndex(s => s.owner.id === selectedOwnerId)
      if (ownerIdx === -1) continue
      const matchChanges = m.changes[ownerIdx] ?? []
      const updates: Record<string, string> = {}
      for (const c of matchChanges) updates[c.field] = c.incoming
      if (Object.keys(updates).length > 0) {
        changes.push({ owner_id: selectedOwnerId, updates })
      }
    }

    return changes
  }

  const pendingChanges = buildChanges()
  const exactApplying = preview.exact_matches.filter(m => checked.has(m.row_index)).length
  const fuzzyApplying = Object.values(fuzzySelections).filter(v => v != null).length

  return (
    <div className="flex flex-col gap-4 overflow-y-auto">
      {/* Summary */}
      <div className="flex items-center gap-3 text-xs">
        <span className="text-green-400">✅ {preview.stats.exact} exactas</span>
        <span className="text-amber-400">⚠️ {preview.stats.fuzzy} aproximadas</span>
        <span className="text-red-400">❌ {preview.stats.no_match} sin match</span>
      </div>

      {/* Exact matches */}
      {preview.exact_matches.length > 0 && (
        <Section title="Coincidencias exactas" count={preview.exact_matches.length} color="text-green-400" defaultOpen>
          <div className="flex flex-col gap-2">
            {preview.exact_matches.map(m => (
              <ExactMatchRow
                key={m.row_index}
                match={m}
                checked={checked.has(m.row_index)}
                onToggle={() => toggleExact(m.row_index)}
              />
            ))}
          </div>
        </Section>
      )}

      {/* Fuzzy matches */}
      {preview.fuzzy_matches.length > 0 && (
        <Section title="Coincidencias aproximadas" count={preview.fuzzy_matches.length} color="text-amber-400" defaultOpen>
          <div className="flex flex-col gap-3">
            {preview.fuzzy_matches.map(m => (
              <FuzzyMatchRow
                key={m.row_index}
                match={m}
                selectedOwnerId={fuzzySelections[m.row_index] ?? null}
                onSelect={ownerId => setFuzzySelections(prev => ({ ...prev, [m.row_index]: ownerId }))}
              />
            ))}
          </div>
        </Section>
      )}

      {/* No matches */}
      {preview.no_matches.length > 0 && (
        <Section title="Sin coincidencia" count={preview.no_matches.length} color="text-red-400">
          <div className="flex flex-col gap-1">
            {preview.no_matches.map(m => (
              <span key={m.row_index} className="text-xs text-slate-500 font-mono">{m.identifier_value}</span>
            ))}
          </div>
        </Section>
      )}

      <div className="flex items-center justify-between pt-2 border-t border-slate-800">
        <span className="text-xs text-slate-400">
          {exactApplying} exactas + {fuzzyApplying} aproximadas = {pendingChanges.length} propietarios
        </span>
        <button
          type="button"
          disabled={pendingChanges.length === 0 || isApplying}
          onClick={() => onApply(pendingChanges)}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs bg-primary-700 text-white hover:bg-primary-600 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {isApplying && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
          Aplicar {pendingChanges.length} cambios
        </button>
      </div>
    </div>
  )
}

function ExactMatchRow({
  match,
  checked,
  onToggle,
}: {
  match: ExactMatch
  checked: boolean
  onToggle: () => void
}) {
  return (
    <label className={[
      'flex items-start gap-2.5 p-2.5 rounded-lg border cursor-pointer transition-colors',
      checked ? 'border-primary-700/40 bg-primary-900/10' : 'border-slate-700 opacity-50',
    ].join(' ')}>
      <input
        type="checkbox"
        checked={checked}
        onChange={onToggle}
        className="mt-0.5 accent-primary-500"
      />
      <div className="flex flex-col gap-1 min-w-0">
        <span className="text-xs text-slate-200 font-medium">{match.owner.name}</span>
        <span className="text-xs text-slate-500 font-mono truncate">{match.identifier_value}</span>
        {match.changes.map(c => (
          <div key={c.field} className="flex items-center gap-2 text-xs">
            <span className="text-slate-500">{c.label}:</span>
            {c.current && (
              <span className="text-red-400 line-through">{c.current}</span>
            )}
            <span className="text-green-400">{c.incoming}</span>
          </div>
        ))}
      </div>
    </label>
  )
}

function FuzzyMatchRow({
  match,
  selectedOwnerId,
  onSelect,
}: {
  match: FuzzyMatch
  selectedOwnerId: number | null
  onSelect: (ownerId: number | null) => void
}) {
  return (
    <div className="p-2.5 rounded-lg border border-slate-700 flex flex-col gap-2">
      <div className="text-xs text-slate-400">
        Valor del sheet: <span className="text-slate-200 font-mono">{match.identifier_value}</span>
      </div>
      <div className="flex flex-col gap-1">
        {match.suggestions.map((s, i) => {
          const matchChanges = match.changes[i] ?? []
          return (
            <label key={s.owner.id} className="flex items-start gap-2 cursor-pointer">
              <input
                type="radio"
                name={`fuzzy-${match.row_index}`}
                checked={selectedOwnerId === s.owner.id}
                onChange={() => onSelect(s.owner.id)}
                className="mt-0.5 accent-primary-500"
              />
              <div className="flex flex-col gap-0.5">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-200">{s.owner.name}</span>
                  <span className="text-xs text-slate-500">{Math.round(s.score * 100)}%</span>
                </div>
                {matchChanges.map(c => (
                  <div key={c.field} className="flex items-center gap-1.5 text-xs">
                    <span className="text-slate-500">{c.label}:</span>
                    {c.current && <span className="text-red-400 line-through">{c.current}</span>}
                    <span className="text-green-400">{c.incoming}</span>
                  </div>
                ))}
              </div>
            </label>
          )
        })}
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="radio"
            name={`fuzzy-${match.row_index}`}
            checked={selectedOwnerId === null}
            onChange={() => onSelect(null)}
            className="accent-primary-500"
          />
          <span className="text-xs text-slate-500">Ignorar esta fila</span>
        </label>
      </div>
    </div>
  )
}

// ── Step 4: done ─────────────────────────────────────────────────────────────

function StepDone({ updated, onClose }: { updated: number; onClose: () => void }) {
  return (
    <div className="flex flex-col items-center gap-4 py-6">
      <div className="w-12 h-12 rounded-full bg-green-900/30 flex items-center justify-center">
        <Check className="w-6 h-6 text-green-400" />
      </div>
      <p className="text-sm text-slate-200 font-medium">
        Se actualizaron {updated} propietario{updated !== 1 ? 's' : ''}
      </p>
      <button
        type="button"
        onClick={onClose}
        className="px-5 py-2 rounded-xl text-xs bg-slate-700 text-slate-200 hover:bg-slate-600 transition-colors"
      >
        Cerrar
      </button>
    </div>
  )
}

// ── Main modal ────────────────────────────────────────────────────────────────

type Props = {
  onClose: () => void
}

export function OwnerSyncModal({ onClose }: Props) {
  const qc = useQueryClient()
  const [step, setStep] = useState<Step>('file')
  const [fileId, setFileId] = useState<string | null>(null)
  const [fileName, setFileName] = useState<string | null>(null)
  const [assignments, setAssignments] = useState<ColumnAssignment>({})
  const [preview, setPreview] = useState<SyncPreviewResult | null>(null)
  const [updated, setUpdated] = useState(0)

  // Load saved config once
  const { data: savedConfig } = useQuery({
    queryKey: ['owner-sync-config'],
    queryFn: ownersApi.syncConfig,
    staleTime: 5 * 60_000,
  })

  useEffect(() => {
    if (savedConfig && fileId === null) {
      setFileId(savedConfig.drive_file_id)
      setFileName(savedConfig.drive_file_name)

      // Rebuild assignments from saved config
      const a: ColumnAssignment = {}
      const idRole = `id:${savedConfig.identifier_type}` as ColumnRole
      a[savedConfig.identifier_column] = idRole
      for (const m of savedConfig.field_mappings) {
        a[m.column] = `field:${m.field}` as ColumnRole
      }
      setAssignments(a)
    }
  }, [savedConfig])

  const previewMutation = useMutation({
    mutationFn: (params: Parameters<typeof ownersApi.syncPreview>[0]) =>
      ownersApi.syncPreview(params),
    onSuccess: (data) => {
      setPreview(data)
      setStep('preview')
    },
  })

  const applyMutation = useMutation({
    mutationFn: (changes: ApplyChange[]) => ownersApi.syncApply(changes),
    onSuccess: (data) => {
      setUpdated(data.updated)
      setStep('done')
      qc.invalidateQueries({ queryKey: ['owners'] })
    },
  })

  function buildPreviewParams(a: ColumnAssignment) {
    let identifierColumn = ''
    let identifierType = ''
    const fieldMappings: FieldMapping[] = []

    for (const [col, role] of Object.entries(a)) {
      if (role.startsWith('id:')) {
        identifierColumn = col
        identifierType = role.replace('id:', '')
      } else if (role.startsWith('field:')) {
        fieldMappings.push({ column: col, field: role.replace('field:', '') })
      }
    }

    return { drive_file_id: fileId!, identifier_column: identifierColumn, identifier_type: identifierType, field_mappings: fieldMappings }
  }

  function handleMappingConfirm(a: ColumnAssignment) {
    setAssignments(a)
    const params = buildPreviewParams(a)
    previewMutation.mutate(params)
  }

  const TITLES: Record<Step, string> = {
    file: 'Sincronizar propietarios — Paso 1: Archivo',
    mapping: 'Sincronizar propietarios — Paso 2: Mapeo de columnas',
    preview: 'Sincronizar propietarios — Paso 3: Vista previa',
    done: 'Sincronizar propietarios — Listo',
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="flex flex-col bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl w-full max-w-3xl h-[85vh] overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex-shrink-0 flex items-center justify-between px-5 py-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <h3 className="text-sm font-semibold text-slate-100">{TITLES[step]}</h3>
            {previewMutation.isPending && <Spinner />}
          </div>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-200 transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Step indicators */}
        {step !== 'done' && (
          <div className="flex-shrink-0 flex items-center gap-0 border-b border-slate-800 px-5">
            {(['file', 'mapping', 'preview'] as const).map((s, i) => {
              const active = step === s
              const past = ['file', 'mapping', 'preview'].indexOf(step) > i
              return (
                <button
                  key={s}
                  type="button"
                  disabled={!past}
                  onClick={() => past && setStep(s)}
                  className={[
                    'px-4 py-2.5 text-xs border-b-2 transition-colors',
                    active ? 'border-primary-500 text-primary-400' : past ? 'border-transparent text-slate-400 hover:text-slate-200' : 'border-transparent text-slate-600 cursor-default',
                  ].join(' ')}
                >
                  {i + 1}. {s === 'file' ? 'Archivo' : s === 'mapping' ? 'Columnas' : 'Vista previa'}
                </button>
              )
            })}
          </div>
        )}

        {/* Body */}
        <div className="flex-1 min-h-0 overflow-y-auto px-5 py-4">
          {step === 'file' && (
            <div className="flex flex-col gap-4">
              <StepFile
                initialFileId={fileId}
                initialFileName={fileName}
                onSelect={(id, name) => { setFileId(id); setFileName(name) }}
              />
              <div className="flex justify-end border-t border-slate-800 pt-3">
                <button
                  type="button"
                  disabled={!fileId}
                  onClick={() => setStep('mapping')}
                  className="px-4 py-2 rounded-xl text-xs bg-primary-700 text-white hover:bg-primary-600 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Siguiente →
                </button>
              </div>
            </div>
          )}

          {step === 'mapping' && fileId && (
            <StepMapping
              fileId={fileId}
              initialAssignments={assignments}
              onConfirm={handleMappingConfirm}
            />
          )}

          {step === 'mapping' && previewMutation.isError && (
            <p className="text-xs text-red-400 mt-2">
              Error al calcular la vista previa. Intenta de nuevo.
            </p>
          )}

          {step === 'preview' && preview && (
            <StepPreview
              preview={preview}
              onApply={changes => applyMutation.mutate(changes)}
              isApplying={applyMutation.isPending}
            />
          )}

          {applyMutation.isError && step === 'preview' && (
            <p className="text-xs text-red-400 mt-2">
              Error al aplicar los cambios. Verifica los datos e intenta de nuevo.
            </p>
          )}

          {step === 'done' && <StepDone updated={updated} onClose={onClose} />}
        </div>
      </div>
    </div>
  )
}
