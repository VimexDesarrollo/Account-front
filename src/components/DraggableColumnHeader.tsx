'use client'

import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { GripVertical } from 'lucide-react'
import { flexRender, type Header, type Table } from '@tanstack/react-table'

type Props<T> = {
  header: Header<T, unknown>
  table: Table<T>
}

export function DraggableColumnHeader<T>({ header, table: _table }: Props<T>) {
  const { attributes, isDragging, listeners, setNodeRef, transform } = useSortable({
    id: header.column.id,
  })

  return (
    <th
      ref={setNodeRef}
      colSpan={header.colSpan}
      style={{
        width: header.getSize(),
        position: 'relative',
        transform: CSS.Translate.toString(transform),
        transition: isDragging ? undefined : 'transform 150ms ease',
        opacity: isDragging ? 0.4 : 1,
        zIndex: isDragging ? 10 : 0,
        userSelect: 'none',
      }}
      className="px-3 py-2.5 text-left font-semibold text-slate-400 uppercase tracking-wider text-xs bg-slate-950"
    >
      <div className="flex items-center gap-1 min-w-0">
        <button
          type="button"
          {...attributes}
          {...listeners}
          tabIndex={-1}
          className="flex-shrink-0 cursor-grab active:cursor-grabbing text-slate-600 hover:text-slate-400 transition-colors focus:outline-none"
          title="Arrastrar para reordenar"
        >
          <GripVertical className="w-3 h-3" />
        </button>
        <span className="truncate">
          {header.isPlaceholder
            ? null
            : flexRender(header.column.columnDef.header, header.getContext())}
        </span>
      </div>

      {header.column.getCanResize() && (
        <div
          onMouseDown={header.getResizeHandler()}
          onTouchStart={header.getResizeHandler()}
          style={{ userSelect: 'none', touchAction: 'none' }}
          className={[
            'absolute right-0 top-0 h-full w-1 cursor-col-resize transition-colors',
            header.column.getIsResizing()
              ? 'bg-primary-500'
              : 'bg-transparent hover:bg-primary-500/60',
          ].join(' ')}
        />
      )}
    </th>
  )
}
