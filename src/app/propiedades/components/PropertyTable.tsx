'use client'

import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  type ColumnOrderState,
  type ColumnSizingState,
} from '@tanstack/react-table'
import {
  DndContext,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import { SortableContext, arrayMove, horizontalListSortingStrategy } from '@dnd-kit/sortable'
import { Building2, RefreshCw } from 'lucide-react'
import { useRef, useState } from 'react'

import { DraggableColumnHeader } from '@/components/DraggableColumnHeader'
import { Pagination } from '@/components/Pagination'
import { PAGE_SIZE } from '../constants'
import type { Property } from '../types'
import { DEFAULT_PROPERTY_ORDER, propertyColumns } from './property-columns'

const ORDER_KEY = 'vimex-table-properties-order'
const SIZING_KEY = 'vimex-table-properties-sizing'

function readJson<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : null
  } catch {
    return null
  }
}

type Props = {
  isLoading: boolean
  paginated: Property[]
  allCount: number
  filteredCount: number
  selectedId: number | null
  page: number
  totalPages: number
  onRowClick: (p: Property) => void
  onPageChange: (page: number) => void
}

export function PropertyTable({
  isLoading, paginated, allCount, filteredCount,
  selectedId, page, totalPages,
  onRowClick, onPageChange,
}: Props) {
  const [columnOrder, setColumnOrder] = useState<ColumnOrderState>(
    () => readJson<string[]>(ORDER_KEY) ?? [...DEFAULT_PROPERTY_ORDER]
  )
  const [columnSizing, setColumnSizing] = useState<ColumnSizingState>(
    () => readJson<ColumnSizingState>(SIZING_KEY) ?? {}
  )
  const sizingTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const table = useReactTable({
    data: paginated,
    columns: propertyColumns,
    state: { columnOrder, columnSizing },
    onColumnOrderChange: order => {
      setColumnOrder(order)
      localStorage.setItem(ORDER_KEY, JSON.stringify(order))
    },
    onColumnSizingChange: updater => {
      const next = typeof updater === 'function' ? updater(columnSizing) : updater
      setColumnSizing(next)
      if (sizingTimer.current) clearTimeout(sizingTimer.current)
      sizingTimer.current = setTimeout(() => {
        localStorage.setItem(SIZING_KEY, JSON.stringify(next))
      }, 300)
    },
    columnResizeMode: 'onChange',
    getCoreRowModel: getCoreRowModel(),
    enableColumnResizing: true,
  })

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } })
  )

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event
    if (!over || active.id === over.id) return
    const current = table.getState().columnOrder
    const from = current.indexOf(active.id as string)
    const to = current.indexOf(over.id as string)
    if (from === -1 || to === -1) return
    table.setColumnOrder(arrayMove(current, from, to))
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-40">
        <RefreshCw className="w-5 h-5 text-slate-500 animate-spin" />
      </div>
    )
  }

  if (allCount === 0) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <Building2 className="w-12 h-12 text-slate-700 mx-auto mb-3" />
          <p className="text-slate-400 text-sm">Sin propiedades registradas</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="bg-slate-900 rounded-xl border border-slate-800 overflow-x-auto">
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <table
            className="text-xs"
            style={{ tableLayout: 'fixed', width: table.getTotalSize(), minWidth: '100%' }}
          >
            <thead>
              {table.getHeaderGroups().map(headerGroup => (
                <tr key={headerGroup.id} className="border-b border-slate-800">
                  <SortableContext items={columnOrder} strategy={horizontalListSortingStrategy}>
                    {headerGroup.headers.map(header => (
                      <DraggableColumnHeader key={header.id} header={header} table={table} />
                    ))}
                  </SortableContext>
                </tr>
              ))}
            </thead>
            <tbody className="divide-y divide-slate-800">
              {table.getRowModel().rows.map(row => {
                const p = row.original
                return (
                  <tr
                    id={`propiedad-row-${p.id}`}
                    key={row.id}
                    onClick={() => onRowClick(p)}
                    className={[
                      'transition-colors cursor-pointer',
                      selectedId === p.id ? 'bg-primary-900/20' : 'hover:bg-slate-800/50',
                    ].join(' ')}
                  >
                    {row.getVisibleCells().map(cell => (
                      <td
                        key={cell.id}
                        className="px-3 py-2.5 overflow-hidden"
                        style={{ width: cell.column.getSize(), maxWidth: cell.column.getSize() }}
                      >
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    ))}
                  </tr>
                )
              })}
            </tbody>
          </table>
        </DndContext>
      </div>

      <Pagination
        page={page}
        totalPages={totalPages}
        totalItems={filteredCount}
        pageSize={PAGE_SIZE}
        itemLabel="propiedades"
        onChange={onPageChange}
      />
    </div>
  )
}
