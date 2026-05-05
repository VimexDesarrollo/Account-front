'use client'

import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useCurrentUser } from '@/lib/hooks'
import apiClient from '@/lib/api'
import type { Property } from '@/app/propiedades/types'
import { EMPTY_LINE, EMPTY_SECTION, EMPTY_STMT } from '../constants'
import type { ConfirmPayload } from '../components/StatementModals'
import type {
  ExpenseCategory,
  LineForm,
  SectionForm,
  StatementDetail,
  StatementSummary,
  StmtForm,
} from '../types'
import { getFirstErrorMessage, periodLabel } from '../utils'

// ─── API ──────────────────────────────────────────────────────────────────────

async function fetchStatements(params?: Record<string, string>): Promise<StatementSummary[]> {
  const res = await apiClient.get('/statements/', { params })
  return res.data
}

async function fetchStatement(id: number): Promise<StatementDetail> {
  const res = await apiClient.get(`/statements/${id}/`)
  return res.data
}

async function fetchProperties(): Promise<Property[]> {
  const res = await apiClient.get('/properties/')
  return res.data
}

async function fetchExpenseCategories(): Promise<ExpenseCategory[]> {
  const res = await apiClient.get('/expense-categories/')
  return res.data
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useEstadosPage() {
  const qc = useQueryClient()
  const { data: user } = useCurrentUser()
  const canManage = user?.role === 'admin' || user?.role === 'superadmin'

  // ── List & selection ──────────────────────────────────────────────────────
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [trashMode, setTrashMode] = useState(false)

  // ── Statement form ────────────────────────────────────────────────────────
  const [showCreate, setShowCreate] = useState(false)
  const [stmtForm, setStmtForm] = useState<StmtForm>(EMPTY_STMT)
  const [stmtError, setStmtError] = useState<string | null>(null)

  // ── Section form ──────────────────────────────────────────────────────────
  const [addSectionFor, setAddSectionFor] = useState<number | null>(null)
  const [sectionForm, setSectionForm] = useState<SectionForm>(EMPTY_SECTION)
  const [sectionError, setSectionError] = useState<string | null>(null)

  // ── Line form ─────────────────────────────────────────────────────────────
  const [addLineFor, setAddLineFor] = useState<number | null>(null)
  const [editLineId, setEditLineId] = useState<number | null>(null)
  const [lineForm, setLineForm] = useState<LineForm>(EMPTY_LINE)
  const [lineError, setLineError] = useState<string | null>(null)

  // ── Confirm dialog ────────────────────────────────────────────────────────
  const [confirm, setConfirm] = useState<ConfirmPayload | null>(null)

  // ── Exchange rate modal ───────────────────────────────────────────────────
  const [showExchangeRateModal, setShowExchangeRateModal] = useState(false)
  const [exchangeRateValue, setExchangeRateValue] = useState('')
  const [exchangeRateError, setExchangeRateError] = useState<string | null>(null)

  // ── Queries ───────────────────────────────────────────────────────────────

  const { data: statements = [], isLoading, refetch } = useQuery({
    queryKey: ['statements', statusFilter],
    queryFn: () => fetchStatements(statusFilter ? { status: statusFilter } : undefined),
  })

  const { data: trashStatements = [], isLoading: trashLoading, refetch: refetchTrash } = useQuery({
    queryKey: ['statements-trash'],
    queryFn: async () => {
      const res = await apiClient.get('/statements/trash/')
      return res.data as StatementSummary[]
    },
    enabled: trashMode,
  })

  const { data: selectedStmt, isLoading: loadingDetail } = useQuery({
    queryKey: ['statement', selectedId],
    queryFn: () => fetchStatement(selectedId!),
    enabled: selectedId !== null,
  })

  const {
    data: properties = [],
    isLoading: propertiesLoading,
    isError: propertiesError,
    error: propertiesQueryError,
  } = useQuery<Property[]>({
    queryKey: ['properties'],
    queryFn: fetchProperties,
    staleTime: 60_000,
  })

  const { data: expenseCategories = [] } = useQuery<ExpenseCategory[]>({
    queryKey: ['expense-categories'],
    queryFn: fetchExpenseCategories,
    staleTime: 5 * 60_000,
  })

  // ── Derived ───────────────────────────────────────────────────────────────

  const availableProperties = useMemo(
    () => [...properties].filter(p => p.is_active).sort((a, b) => a.name.localeCompare(b.name, 'es-MX')),
    [properties],
  )

  const filtered = useMemo(() => {
    if (!search.trim()) return statements
    const q = search.toLowerCase()
    return statements.filter(s =>
      s.property_name.toLowerCase().includes(q) ||
      (s.owner_name?.toLowerCase().includes(q) ?? false) ||
      (s.period_start ? periodLabel(s.period_start).toLowerCase().includes(q) : false) ||
      s.section_summaries.some(sec =>
        `${sec.section_type} ${sec.currency} ${sec.period_start ?? ''} ${sec.period_end ?? ''}`.toLowerCase().includes(q)
      ),
    )
  }, [search, statements])

  const activeCategory = expenseCategories.find(c => c.slug === lineForm.category)
  const activeLineSection = selectedStmt?.sections.find(s => s.id === addLineFor)
  const sectionPeriodStart = activeLineSection?.period_start ?? null
  const sectionPeriodEnd = activeLineSection?.period_end ?? null

  const propertyState = { availableProperties, propertiesLoading, propertiesError, propertiesQueryError }

  // ── Statement mutations ───────────────────────────────────────────────────

  const createStmt = useMutation({
    mutationFn: async (data: StmtForm) => {
      const res = await apiClient.post('/statements/', {
        property: data.property,
        status: data.status,
        notes: data.notes,
      })
      await apiClient.post(`/statements/${res.data.id}/sections/`, {
        section_type: 'expenses',
        currency: 'MXN',
        period_start: data.expenses_period_start,
        period_end: data.expenses_period_end,
        opening_balance: '0',
      })
      if (data.include_rents_section) {
        await apiClient.post(`/statements/${res.data.id}/sections/`, {
          section_type: 'rents',
          currency: 'USD',
          period_start: data.rents_period_start,
          period_end: data.rents_period_end,
          opening_balance: '0',
        })
      }
      return res
    },
    onSuccess: (res) => {
      qc.invalidateQueries({ queryKey: ['statements'] })
      qc.invalidateQueries({ queryKey: ['statement', res.data.id] })
      handleCloseCreate()
      setSelectedId(res.data.id)
    },
    onError: (err: any) => {
      setStmtError(getFirstErrorMessage(err?.response?.data, 'Error al crear el estado de cuenta.', ['period_end', 'property']))
    },
  })

  const deleteStmt = useMutation({
    mutationFn: (id: number) => apiClient.delete(`/statements/${id}/`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['statements'] })
      qc.invalidateQueries({ queryKey: ['statements-trash'] })
    },
  })

  const restoreStmt = useMutation({
    mutationFn: (id: number) => apiClient.post(`/statements/${id}/restore/`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['statements'] })
      qc.invalidateQueries({ queryKey: ['statements-trash'] })
    },
  })

  const permanentDeleteStmt = useMutation({
    mutationFn: (id: number) => apiClient.delete(`/statements/${id}/permanent/`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['statements-trash'] })
    },
  })

  const publishStmt = useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) =>
      apiClient.patch(`/statements/${id}/`, { status }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['statements'] })
      qc.invalidateQueries({ queryKey: ['statement', selectedId] })
    },
  })

  const updateExchangeRate = useMutation({
    mutationFn: ({ id, usd_exchange_rate }: { id: number; usd_exchange_rate: string }) =>
      apiClient.patch(`/statements/${id}/`, { usd_exchange_rate }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['statements'] })
      qc.invalidateQueries({ queryKey: ['statement', selectedId] })
      setShowExchangeRateModal(false)
      setExchangeRateError(null)
    },
    onError: (err: any) => {
      setExchangeRateError(getFirstErrorMessage(err?.response?.data, 'No pudimos guardar el tipo de cambio.', ['usd_exchange_rate']))
    },
  })

  // ── Section mutations ─────────────────────────────────────────────────────

  const createSection = useMutation({
    mutationFn: ({ stmtId, data }: { stmtId: number; data: object }) =>
      apiClient.post(`/statements/${stmtId}/sections/`, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['statement', selectedId] })
      handleCloseSection()
    },
    onError: (err: any) => {
      setSectionError(getFirstErrorMessage(err?.response?.data, 'Error al crear la sección.'))
    },
  })

  const deleteSection = useMutation({
    mutationFn: (id: number) => apiClient.delete(`/sections/${id}/`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['statement', selectedId] })
    },
  })

  // ── Line mutations ────────────────────────────────────────────────────────

  const createLine = useMutation({
    mutationFn: ({ sectionId, data }: { sectionId: number; data: object }) =>
      apiClient.post(`/sections/${sectionId}/lines/`, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['statement', selectedId] })
      handleCloseLine()
    },
    onError: (err: any) => {
      setLineError(getFirstErrorMessage(err?.response?.data, 'Error al crear la línea.', ['income', 'expense']))
    },
  })

  const updateLine = useMutation({
    mutationFn: ({ id, data }: { id: number; data: object }) =>
      apiClient.patch(`/lines/${id}/`, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['statement', selectedId] })
      handleCloseLine()
    },
    onError: (err: any) => {
      setLineError(getFirstErrorMessage(err?.response?.data, 'Error al actualizar la línea.', ['income', 'expense', 'payee']))
    },
  })

  const deleteLine = useMutation({
    mutationFn: (id: number) => apiClient.delete(`/lines/${id}/`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['statement', selectedId] })
    },
  })

  // ── Handlers ──────────────────────────────────────────────────────────────

  function handleCloseCreate() {
    setShowCreate(false)
    setStmtForm(EMPTY_STMT)
    setStmtError(null)
  }

  function handleCloseSection() {
    setAddSectionFor(null)
    setSectionForm(EMPTY_SECTION)
    setSectionError(null)
  }

  function handleCloseLine() {
    setAddLineFor(null)
    setEditLineId(null)
    setLineForm(EMPTY_LINE)
    setLineError(null)
  }

  function handleOpenEditLine(line: { id: number; date: string | null; payee: string; category: string; memo: string; income: string; expense: string }) {
    setEditLineId(line.id)
    setLineForm({ date: line.date ?? '', payee: line.payee, category: line.category, memo: line.memo, income: line.income, expense: line.expense })
    setLineError(null)
  }

  function handleOpenLineForm(sectionId: number) {
    setAddLineFor(sectionId)
    setLineForm(EMPTY_LINE)
  }

  function handleSelectStatement(id: number) {
    setSelectedId(id === selectedId ? null : id)
  }

  function handleTrashStatement(id: number) {
    setConfirm({
      title: 'Enviar a la papelera',
      message: 'El estado de cuenta se moverá a la papelera. Podrás restaurarlo desde ahí cuando quieras.',
      confirmLabel: 'Enviar a papelera',
      onConfirm: async () => {
        await deleteStmt.mutateAsync(id)
        if (selectedId === id) setSelectedId(null)
      },
    })
  }

  function handlePermanentDelete(id: number) {
    setConfirm({
      title: 'Eliminar definitivamente',
      message: 'Esta acción es permanente. El estado de cuenta y todos sus datos se borrarán para siempre.',
      confirmLabel: 'Eliminar definitivamente',
      onConfirm: () => permanentDeleteStmt.mutateAsync(id),
    })
  }

  function handleDeleteSection(id: number) {
    setConfirm({
      title: 'Eliminar sección',
      message: 'Se eliminarán la sección y todas sus líneas. ¿Continuar?',
      confirmLabel: 'Eliminar',
      onConfirm: () => deleteSection.mutateAsync(id),
    })
  }

  function handleDeleteLine(id: number) {
    setConfirm({
      title: 'Eliminar línea',
      message: '¿Eliminar esta línea de transacción?',
      confirmLabel: 'Eliminar',
      onConfirm: () => deleteLine.mutateAsync(id),
    })
  }

  function handleToggleTrash() {
    setTrashMode(v => !v)
    setSelectedId(null)
    if (!trashMode) refetchTrash()
  }

  function handleOpenExchangeRateModal() {
    setExchangeRateValue(selectedStmt?.usd_exchange_rate ?? '')
    setExchangeRateError(null)
    setShowExchangeRateModal(true)
  }

  function handleCloseExchangeRateModal() {
    setShowExchangeRateModal(false)
    setExchangeRateError(null)
  }

  function setStmtField<K extends keyof StmtForm>(field: K, value: StmtForm[K]) {
    setStmtForm(c => ({ ...c, [field]: value }))
  }

  function setSectionField<K extends keyof SectionForm>(field: K, value: SectionForm[K]) {
    setSectionForm(c => ({ ...c, [field]: value }))
  }

  function setLineField<K extends keyof LineForm>(field: K, value: LineForm[K]) {
    setLineForm(c => ({ ...c, [field]: value }))
  }

  function handleCreateStmt(event: React.FormEvent) {
    event.preventDefault()
    if (propertiesLoading) { setStmtError('Las propiedades todavía se están cargando.'); return }
    if (propertiesError) { setStmtError('No se pudieron cargar las propiedades.'); return }
    if (availableProperties.length === 0) { setStmtError('No hay propiedades disponibles para crear estados de cuenta.'); return }
    if (!stmtForm.property) { setStmtError('Selecciona una propiedad.'); return }
    if (!stmtForm.expenses_period_start || !stmtForm.expenses_period_end) { setStmtError('El bloque de gastos necesita inicio y fin del periodo.'); return }
    if (stmtForm.include_rents_section && (!stmtForm.rents_period_start || !stmtForm.rents_period_end)) { setStmtError('El bloque de reservas necesita inicio y fin del periodo.'); return }
    setStmtError(null)
    createStmt.mutate(stmtForm)
  }

  function handleCreateSection(event: React.FormEvent) {
    event.preventDefault()
    if (!addSectionFor) return
    if (!sectionForm.period_start || !sectionForm.period_end) { setSectionError('Cada bloque necesita inicio y fin del periodo.'); return }
    setSectionError(null)
    createSection.mutate({ stmtId: addSectionFor, data: sectionForm })
  }

  function validateLineForm(): boolean {
    const income = parseFloat(lineForm.income) || 0
    const expense = parseFloat(lineForm.expense) || 0
    if (income > 0 && expense > 0) { setLineError('Una línea no puede tener ingreso y gasto al mismo tiempo.'); return false }
    if (income === 0 && expense === 0) { setLineError('La línea debe tener un ingreso o un gasto mayor a cero.'); return false }
    if (!lineForm.payee.trim()) { setLineError('El concepto / beneficiario es obligatorio.'); return false }
    return true
  }

  function handleCreateLine(event: React.FormEvent) {
    event.preventDefault()
    if (!addLineFor) return
    if (!validateLineForm()) return
    if (lineForm.category === 'property_management') {
      const section = selectedStmt?.sections.find(s => s.id === addLineFor)
      if (section?.lines.some(l => l.category === 'property_management')) {
        setLineError('Ya existe una línea de Property Management en esta sección.'); return
      }
    }
    setLineError(null)
    createLine.mutate({ sectionId: addLineFor, data: lineForm })
  }

  function handleEditLine(event: React.FormEvent) {
    event.preventDefault()
    if (!editLineId) return
    if (!validateLineForm()) return
    if (lineForm.category === 'property_management') {
      const section = selectedStmt?.sections.find(s => s.lines.some(l => l.id === editLineId))
      if (section?.lines.some(l => l.category === 'property_management' && l.id !== editLineId)) {
        setLineError('Ya existe una línea de Property Management en esta sección.'); return
      }
    }
    setLineError(null)
    updateLine.mutate({ id: editLineId, data: lineForm })
  }

  function handleSubmitExchangeRate(event: React.FormEvent) {
    event.preventDefault()
    if (!selectedId) return
    if (!exchangeRateValue.trim()) { setExchangeRateError('Ingresa un tipo de cambio.'); return }
    updateExchangeRate.mutate({ id: selectedId, usd_exchange_rate: exchangeRateValue })
  }

  // ── Return ────────────────────────────────────────────────────────────────

  return {
    // Auth
    canManage,
    // List
    filtered, isLoading, refetch,
    trashStatements, trashLoading, refetchTrash,
    trashMode, search, statusFilter,
    selectedId, selectedStmt, loadingDetail,
    // Properties & categories
    propertyState, expenseCategories, activeCategory,
    sectionPeriodStart, sectionPeriodEnd,
    // Statement form
    showCreate, stmtForm, stmtError,
    // Section form
    addSectionFor, sectionForm, sectionError,
    // Line form
    addLineFor, editLineId, lineForm, lineError,
    // Exchange rate
    showExchangeRateModal, exchangeRateValue, exchangeRateError,
    // Confirm dialog (single payload)
    confirm, setConfirm,
    // Mutations (for isPending outside confirm flow)
    createStmt, publishStmt, updateExchangeRate, createSection, createLine, updateLine,
    restoreStmt,
    // Handlers
    setSearch, setStatusFilter,
    setAddSectionFor,
    handleSelectStatement, handleToggleTrash,
    handleTrashStatement, handlePermanentDelete, handleDeleteSection, handleDeleteLine,
    handleOpenCreate: () => { setShowCreate(true); setStmtError(null) },
    handleCloseCreate,
    handleCreateStmt,
    handleCreateSection, handleCloseSection,
    handleOpenLineForm, handleOpenEditLine, handleCreateLine, handleEditLine, handleCloseLine,
    setLineField, setSectionField, setStmtField,
    handleOpenExchangeRateModal, handleCloseExchangeRateModal, handleSubmitExchangeRate,
    setExchangeRateValue,
  }
}
