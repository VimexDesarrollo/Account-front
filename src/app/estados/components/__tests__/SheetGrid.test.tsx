import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'
import { applyColumnFilters } from '../sheetUtils'
import { SheetGrid } from '../SheetGrid'

// Render createPortal content inline so we can query it
vi.mock('react-dom', async () => {
  const actual = await vi.importActual<typeof import('react-dom')>('react-dom')
  return { ...actual, createPortal: (node: React.ReactNode) => node }
})

// ─── applyColumnFilters (pure, no render needed) ───────────────────────────────

describe('applyColumnFilters', () => {
  const rows = [
    ['manzana', '100'],
    ['naranja', '200'],
    ['manzana', '300'],
  ]

  it('returns all rows when no filters are active', () => {
    expect(applyColumnFilters(rows, {})).toHaveLength(3)
  })

  it('filters by a single column value', () => {
    const result = applyColumnFilters(rows, { A: new Set(['manzana']) })
    expect(result).toHaveLength(2)
    expect(result.every((r: string[]) => r[0] === 'manzana')).toBe(true)
  })

  it('applies multiple column filters with AND logic', () => {
    const multiRows = [
      ['A', 'X'],
      ['A', 'Y'],
      ['B', 'X'],
    ]
    const result = applyColumnFilters(multiRows, {
      A: new Set(['A']),
      B: new Set(['X']),
    })
    expect(result).toHaveLength(1)
    expect(result[0]).toEqual(['A', 'X'])
  })
})

// ─── SheetGrid integration ─────────────────────────────────────────────────────

function renderGrid(rows: string[][], colLetters: string[]) {
  return render(
    <SheetGrid
      rows={rows}
      colLetters={colLetters}
      mapping={{}}
      hasMappings={false}
      hasKeyword={false}
      onSelectRow={vi.fn()}
    />,
  )
}

describe('SheetGrid', () => {
  it('renders all rows when no filter is active', () => {
    renderGrid([['foo'], ['bar'], ['baz']], ['A'])
    expect(screen.getAllByRole('row').length).toBeGreaterThanOrEqual(3)
    expect(screen.getByText('foo')).toBeInTheDocument()
    expect(screen.getByText('bar')).toBeInTheDocument()
  })

  it('opens column menu when chevron button is clicked', async () => {
    const user = userEvent.setup()
    renderGrid([['foo'], ['bar']], ['A'])

    await user.click(screen.getByLabelText('Opciones de columna A'))
    expect(screen.getByText('Filtrar valores')).toBeInTheDocument()
  })

  it('shows unique column values in filter view', async () => {
    const user = userEvent.setup()
    renderGrid([['manzana'], ['naranja'], ['manzana']], ['A'])

    await user.click(screen.getByLabelText('Opciones de columna A'))
    await user.click(screen.getByText('Filtrar valores'))

    // Only 2 unique values despite 3 rows — verified via checkboxes
    const checkboxes = screen.getAllByRole('checkbox')
    expect(checkboxes).toHaveLength(2)
    const labels = checkboxes.map(cb => cb.closest('label')?.textContent?.trim())
    expect(labels).toContain('manzana')
    expect(labels).toContain('naranja')
  })

  it('filters displayed rows after applying a column filter', async () => {
    const user = userEvent.setup()
    renderGrid([['manzana'], ['naranja'], ['manzana']], ['A'])

    await user.click(screen.getByLabelText('Opciones de columna A'))
    await user.click(screen.getByText('Filtrar valores'))

    // Uncheck 'naranja'
    const naranjaCheckbox = screen.getAllByRole('checkbox').find(
      cb => cb.closest('label')?.textContent?.includes('naranja'),
    )!
    await user.click(naranjaCheckbox)
    await user.click(screen.getByText('Aplicar'))

    // 'naranja' row should be gone from the table body
    expect(screen.queryByText('naranja')).not.toBeInTheDocument()
    expect(screen.getAllByText('manzana').length).toBeGreaterThanOrEqual(2)
  })
})
