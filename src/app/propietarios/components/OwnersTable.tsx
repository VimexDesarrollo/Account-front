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
import { RefreshCw, Users } from 'lucide-react'
import { useRef, useState } from 'react'

import { DraggableColumnHeader } from '@/components/DraggableColumnHeader'
import type { Owner } from '../types'
import { DEFAULT_OWNER_ORDER, ownerColumns } from './owner-columns'

const ORDER_KEY = 'vimex-table-owners-order'
const SIZING_KEY = 'vimex-table-owners-sizing'

function readJson<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : null
  } catch {
    return null
  }
}

type OwnersTableProps = {
  owners: Owner[]
  isLoading: boolean
  selectedOwnerId: number | null
  onSelectOwner: (owner: Owner) => void
}

export function OwnersTable({ owners, isLoading, selectedOwnerId, onSelectOwner }: OwnersTableProps) {
  const [columnOrder, setColumnOrder] = useState<ColumnOrderState>(
    () => readJson<string[]>(ORDER_KEY) ?? [...DEFAULT_OWNER_ORDER]
  )
  const [columnSizing, setColumnSizing] = useState<ColumnSizingState>(
    () => readJson<ColumnSizingState>(SIZING_KEY) ?? {}
  )
  const sizingTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const table = useReactTable({
    data: owners,
    columns: ownerColumns,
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

  if (owners.length === 0) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <Users className="w-12 h-12 text-slate-700 mx-auto mb-3" />
          <p className="text-slate-400 text-sm">Sin propietarios registrados</p>
        </div>
      </div>
    )
  }

  return (
    <div id="propietarios-tabla" className="bg-slate-900 rounded-xl border border-slate-800 overflow-x-auto">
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
              const owner = row.original
              return (
                <tr
                  id={`propietario-row-${owner.id}`}
                  key={row.id}
                  onClick={() => onSelectOwner(owner)}
                  className={[
                    'transition-colors cursor-pointer',
                    selectedOwnerId === owner.id ? 'bg-primary-900/20' : 'hover:bg-slate-800/50',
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
  )
}
