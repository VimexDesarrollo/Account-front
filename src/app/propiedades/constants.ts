import type { PropertyForm } from './types'

export const PAGE_SIZE = 25

export const EMPTY_FORM: PropertyForm = {
  name: '', company: 'vimex', property_id: '', nom_code: '',
  reservation_code: '', city: '', address: '', maps_link: '',
  is_active: true, owner: '',
}

export const COMPANY_LABELS: Record<string, string> = {
  vimex: 'Vimex',
  stella: 'Stella',
}

export const COMPANY_COLORS: Record<string, string> = {
  vimex: 'bg-primary-800/40 text-primary-300 border-primary-700/40',
  stella: 'bg-amber-900/40 text-amber-300 border-amber-700/40',
}

// Shared Tailwind class strings for form inputs
export const INPUT_CLASS =
  'w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-primary-500'

export const LABEL_CLASS = 'block text-xs text-slate-500 mb-1'
