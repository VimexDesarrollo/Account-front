'use client'
import { SheetGrid } from '@/app/estados/components/SheetGrid'

const ROWS: string[][] = Array.from({ length: 50 }, (_, i) => [
  `2026-04-${String(i + 1).padStart(2, '0')}`, `Concepto ${i + 1}`,
  `PALM${i + 1}`, `${(i + 1) * 100}.00`, `${(i + 1) * 16}.00`, `${(i + 1) * 116}.00`,
])
const COLS = ['A', 'B', 'C', 'D', 'E', 'F']
const MAPPING = { A: 'date', B: 'concept', C: 'property' }

// Nivel 4: + Modal completo (fixed inset-0 + panel + px-5 py-4)
export default function Level4() {
  return (
    <div className="bg-slate-950 min-h-screen">
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
        <div className="bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl w-full max-w-5xl">
          <div className="px-5 py-4">
            <div className="flex flex-col gap-3" style={{ minHeight: '400px', maxHeight: '65vh' }}>
              <div className="flex flex-col min-h-0 flex-1">
                <SheetGrid rows={ROWS} colLetters={COLS} mapping={MAPPING}
                  hasMappings hasKeyword={false} onSelectRow={() => {}} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
