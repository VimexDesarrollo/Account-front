import type { LineForm, SectionForm, StmtForm } from './types'

export const SECTION_LABELS: Record<string, string> = {
  expenses: 'Gastos',
  rents: 'Rentas',
}

export const SECTION_COLORS: Record<string, string> = {
  expenses: 'text-red-400',
  rents: 'text-emerald-400',
}

export const STATUS_LABELS: Record<string, string> = {
  draft: 'Borrador',
  published: 'Publicado',
}

export const STATUS_COLORS: Record<string, string> = {
  draft: 'bg-amber-900/40 text-amber-300 border-amber-700/40',
  published: 'bg-emerald-900/40 text-emerald-300 border-emerald-700/40',
}

export const COMPANY_COLORS: Record<string, string> = {
  vimex: 'bg-primary-800/40 text-primary-300 border-primary-700/40',
  stella: 'bg-amber-900/40 text-amber-300 border-amber-700/40',
}

export const EMPTY_STMT: StmtForm = {
  property: '',
  expenses_period_start: '',
  expenses_period_end: '',
  include_rents_section: false,
  rents_period_start: '',
  rents_period_end: '',
  status: 'draft',
  notes: '',
}

export const EMPTY_SECTION: SectionForm = {
  section_type: 'expenses',
  currency: 'MXN',
  period_start: '',
  period_end: '',
  opening_balance: '0',
}

export const EMPTY_LINE: LineForm = {
  date: '',
  payee: '',
  category: '',
  memo: '',
  income: '0',
  expense: '0',
}
