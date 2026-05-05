'use client'

import { SheetGrid } from '@/app/estados/components/SheetGrid'

const MOCK_ROWS: string[][] = Array.from({ length: 50 }, (_, i) => [
  `2026-04-${String(i + 1).padStart(2, '0')}`,
  `Concepto ${i + 1}`,
  `PALM${i + 1}`,
  `${(i + 1) * 100}.00`,
  `${(i + 1) * 16}.00`,
  `${(i + 1) * 116}.00`,
])

const COL_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F']
const MAPPING = { A: 'date', B: 'concept', C: 'property' }

// ─── Nivel 0: SheetGrid solo ─────────────────────────────────────
function Level0() {
  return (
    <div style={{ height: '400px', display: 'flex', flexDirection: 'column' }} data-level="0">
      <SheetGrid rows={MOCK_ROWS} colLetters={COL_LETTERS} mapping={MAPPING}
        hasMappings hasKeyword={false} onSelectRow={() => {}} />
    </div>
  )
}

// ─── Nivel 1: + wrapper de SheetPicker ──────────────────────────
function Level1() {
  return (
    <div style={{ height: '400px', display: 'flex', flexDirection: 'column' }} data-level="1">
      <div className="flex flex-col min-h-0 flex-1">
        <SheetGrid rows={MOCK_ROWS} colLetters={COL_LETTERS} mapping={MAPPING}
          hasMappings hasKeyword={false} onSelectRow={() => {}} />
      </div>
    </div>
  )
}

// ─── Nivel 2: + wrapper de DriveRowPickerModal ──────────────────
function Level2() {
  return (
    <div style={{ height: '600px', display: 'flex', flexDirection: 'column' }} data-level="2">
      <div className="flex flex-col gap-3" style={{ minHeight: '400px', maxHeight: '65vh' }}>
        <div className="flex flex-col min-h-0 flex-1">
          <SheetGrid rows={MOCK_ROWS} colLetters={COL_LETTERS} mapping={MAPPING}
            hasMappings hasKeyword={false} onSelectRow={() => {}} />
        </div>
      </div>
    </div>
  )
}

// ─── Nivel 3: + ChainStepPanel (overflow: clip) ─────────────────
function Level3() {
  return (
    <div style={{ height: '600px', display: 'flex', flexDirection: 'column' }} data-level="3">
      <div className="rounded-lg border border-slate-700 flex flex-col"
        style={{ maxHeight: '400px', overflow: 'clip' }}>
        <div className="flex flex-col min-h-0 flex-1">
          <SheetGrid rows={MOCK_ROWS} colLetters={COL_LETTERS} mapping={MAPPING}
            hasMappings hasKeyword={false} onSelectRow={() => {}} />
        </div>
      </div>
    </div>
  )
}

// ─── Nivel 4: + Modal completo ──────────────────────────────────
function Level4() {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" data-level="4">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl w-full max-w-5xl">
        <div className="px-5 py-4">
          <div className="flex flex-col gap-3" style={{ minHeight: '400px', maxHeight: '65vh' }}>
            <div className="flex flex-col min-h-0 flex-1">
              <SheetGrid rows={MOCK_ROWS} colLetters={COL_LETTERS} mapping={MAPPING}
                hasMappings hasKeyword={false} onSelectRow={() => {}} />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── Página raíz: muestra el nivel según query param ────────────
export default function FixturePage({
  searchParams,
}: {
  searchParams: { level?: string }
}) {
  const level = Number(searchParams.level ?? 0)
  return (
    <div className="bg-slate-950 min-h-screen">
      {level === 0 && <Level0 />}
      {level === 1 && <Level1 />}
      {level === 2 && <Level2 />}
      {level === 3 && <Level3 />}
      {level === 4 && <Level4 />}
    </div>
  )
}
