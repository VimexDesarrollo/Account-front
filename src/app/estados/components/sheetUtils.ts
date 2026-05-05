import { normalizeDate, normalizeDateRange } from '@/lib/dates'
import type { LineForm } from '../types'

export function applyColumnFilters(
  rows: string[][],
  activeFilters: Record<string, Set<string>>,
): string[][] {
  if (Object.keys(activeFilters).length === 0) return rows
  return rows.filter(row =>
    Object.entries(activeFilters).every(([col, allowed]) => {
      const idx = col.charCodeAt(0) - 65 // A→0, B→1…
      return allowed.has(row[idx] ?? '')
    }),
  )
}

export function colLetterToIndex(col: string): number {
  let index = 0
  for (let i = 0; i < col.length; i++) {
    index = index * 26 + (col.toUpperCase().charCodeAt(i) - 64)
  }
  return index - 1
}

/**
 * Fallback row→form mapper for when categoryId is unavailable.
 * The primary path uses spreadsheetsApi.mapRow() (server-side).
 */
export function mapRowToForm(row: string[], mapping: Record<string, string>): Partial<LineForm> {
  const result: Partial<LineForm> = {}
  for (const [col, field] of Object.entries(mapping)) {
    const value = row[colLetterToIndex(col)] ?? ''
    if (!value) continue
    if (field === 'expense' || field === 'income') {
      result[field] = value
    } else if (field === 'date') {
      const range = normalizeDateRange(value)
      result.date = range ? range.from : normalizeDate(value)
    } else if (field === 'payee') {
      result.payee = value
    } else if (field === 'category') {
      result.category = value
    } else if (field === 'memo') {
      result.memo = value
    } else if (field === 'notes') {
      result.memo = result.memo ? `${result.memo} | ${value}` : value
    }
  }
  return result
}
