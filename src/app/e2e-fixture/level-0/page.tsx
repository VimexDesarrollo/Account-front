'use client'
import { SheetGrid } from '@/app/estados/components/SheetGrid'

const ROWS: string[][] = Array.from({ length: 50 }, (_, i) => [
  `2026-04-${String(i + 1).padStart(2, '0')}`, `Concepto ${i + 1}`,
  `PALM${i + 1}`, `${(i + 1) * 100}.00`, `${(i + 1) * 16}.00`, `${(i + 1) * 116}.00`,
])
const COLS = ['A', 'B', 'C', 'D', 'E', 'F']
const MAPPING = { A: 'date', B: 'concept', C: 'property' }

// Nivel 0: SheetGrid solo — baseline
export default function Level0() {
  return (
    <div className="bg-slate-950 p-4" style={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
      <SheetGrid rows={ROWS} colLetters={COLS} mapping={MAPPING}
        hasMappings hasKeyword={false} onSelectRow={() => {}} />
    </div>
  )
}
