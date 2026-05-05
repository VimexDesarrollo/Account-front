import type { Property } from '@/app/propiedades/types'

export type StatementLine = {
  id: number
  date: string | null
  payee: string
  category: string
  memo: string
  income: string
  expense: string
  sort_order: number
}

export type StatementSection = {
  id: number
  section_type: 'expenses' | 'rents'
  currency: 'MXN' | 'USD'
  period_start: string | null
  period_end: string | null
  opening_balance: string
  sort_order: number
  lines: StatementLine[]
  closing_balance: string
}

export type StatementSectionSummary = {
  id: number
  section_type: 'expenses' | 'rents'
  currency: 'MXN' | 'USD'
  period_start: string | null
  period_end: string | null
}

export type StatementSummary = {
  id: number
  property: number
  property_name: string
  property_code: string
  property_nom_code: string
  property_company: string
  owner_name: string | null
  period_start: string | null
  period_end: string | null
  status: 'draft' | 'published'
  usd_exchange_rate: string | null
  notes: string
  section_summaries: StatementSectionSummary[]
  created_at: string
  updated_at: string
  deleted_at: string | null
}

export type StatementDetail = StatementSummary & {
  sections: StatementSection[]
}

export type StmtForm = {
  property: number | ''
  expenses_period_start: string
  expenses_period_end: string
  include_rents_section: boolean
  rents_period_start: string
  rents_period_end: string
  status: string
  notes: string
}

export type SectionForm = {
  section_type: string
  currency: string
  period_start: string
  period_end: string
  opening_balance: string
}

export type LineForm = {
  date: string
  payee: string
  category: string
  memo: string
  income: string
  expense: string
  monto?: string
  currency?: 'MXN' | 'USD'
  usd_exchange_rate?: string
}

export type CategoryDriveFile = {
  id: number
  drive_file_id: string
  drive_file_name: string
  column_mapping: Record<string, string>
  frozen_rows: number
  frozen_columns: number
}

export type ExpenseCategory = {
  id: number
  name: string
  slug: string
  drive_files: CategoryDriveFile[]
  step_sequence: Array<{ primaryFileId: string | null; fallbackFileId: string | null }>
}

export type FileCrossReference = {
  id: number
  source_file: number
  target_file: number
  source_file_name: string
  target_file_name: string
  join_fields: string[]
  created_at: string
}

export type PropertyQueryState = {
  availableProperties: Property[]
  propertiesLoading: boolean
  propertiesError: boolean
  propertiesQueryError: unknown
}
