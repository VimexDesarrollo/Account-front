'use client'

import type { ReactNode } from 'react'
import { X } from 'lucide-react'

type ModalProps = {
  title: string
  onClose: () => void
  children: ReactNode
  wide?: boolean
  elevated?: boolean
}

export function Modal({ title, onClose, children, wide = false, elevated = false }: ModalProps) {
  const zIndex = elevated ? 'z-[60]' : 'z-50'
  return (
    <div
      id="modal-overlay"
      className={`fixed inset-0 ${zIndex} flex items-center justify-center bg-black/60 backdrop-blur-sm p-4`}
      onClick={onClose}
    >
      <div
        id="modal-panel"
        className={`flex flex-col bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl w-full overflow-hidden ${wide ? 'h-[90vh] max-w-5xl' : 'max-h-[90vh] max-w-md'}`}
        onClick={(event) => event.stopPropagation()}
      >
        <div id="modal-header" className="flex-shrink-0 flex items-center justify-between px-5 py-4 border-b border-slate-800">
          <h3 className="text-sm font-semibold text-slate-100">{title}</h3>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-200 transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div id="modal-body" className="flex flex-col flex-1 min-h-0 px-5 py-4">{children}</div>
      </div>
    </div>
  )
}
