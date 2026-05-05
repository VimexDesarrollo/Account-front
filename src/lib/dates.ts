const MONTH_INDEX: Record<string, string> = {
  ene: '01', jan: '01', enero: '01', january: '01',
  feb: '02', febrero: '02', february: '02',
  mar: '03', marzo: '03', march: '03',
  abr: '04', apr: '04', abril: '04', april: '04',
  may: '05', mayo: '05',
  jun: '06', junio: '06', june: '06',
  jul: '07', julio: '07', july: '07',
  ago: '08', aug: '08', agosto: '08', august: '08',
  sep: '09', sept: '09', septiembre: '09', september: '09',
  oct: '10', octubre: '10', october: '10',
  nov: '11', noviembre: '11', november: '11',
  dic: '12', dec: '12', diciembre: '12', december: '12',
}

function pad(n: string | number): string {
  return String(n).padStart(2, '0')
}

function toYMD(y: string, m: string | number, d: string | number): string {
  const year = String(y).length === 2 ? `20${y}` : y
  return `${year}-${pad(m)}-${pad(d)}`
}

/**
 * Convierte cualquier string de fecha a formato yyyy-MM-dd.
 * Devuelve '' si no reconoce el formato.
 *
 * Formatos soportados:
 *   44926             → número serial de Excel/Sheets
 *   2026-04-15        → ISO (ya correcto)
 *   2026-04-15T00:00Z → ISO con hora
 *   15/04/2026        → dd/MM/yyyy (México)
 *   15-04-2026        → dd-MM-yyyy
 *   15.04.2026        → dd.MM.yyyy
 *   15/04/26          → dd/MM/yy
 *   2026/04/15        → yyyy/MM/dd
 *   15-abr-2026       → dd-MMM-yyyy (español)
 *   15 abr 26         → dd MMM yy
 *   15/Apr/2026       → dd/MMM/yyyy (inglés)
 *   Apr 15, 2026      → MMM dd, yyyy
 *   Abril 15 2026     → MMMM dd yyyy
 */
export function normalizeDate(raw: string): string {
  const s = raw.trim()
  if (!s) return ''

  // Excel/Sheets serial number (5 dígitos cubre ~1927–2173)
  if (/^\d{5}$/.test(s)) {
    const serial = parseInt(s, 10)
    const date = new Date(Date.UTC(1899, 11, 30) + serial * 86400000)
    if (!isNaN(date.getTime())) return date.toISOString().slice(0, 10)
  }

  // Quitar porción de hora: "2026-04-02 00:00:00" / "T00:00:00Z"
  const noTime = s
    .replace(/[T\s]\d{1,2}:\d{2}(:\d{2})?(\.\d+)?(Z|[+-]\d{2}:?\d{2})?\s*(AM|PM)?$/i, '')
    .trim()

  // Ya es YYYY-MM-DD
  if (/^\d{4}-\d{2}-\d{2}$/.test(noTime)) return noTime

  // DD/MM/YYYY  DD-MM-YYYY  DD.MM.YYYY
  const dmy4 = noTime.match(/^(\d{1,2})[\/\-\.](\d{1,2})[\/\-\.](\d{4})$/)
  if (dmy4) return toYMD(dmy4[3], dmy4[2], dmy4[1])

  // DD/MM/YY  DD-MM-YY  (año de 2 dígitos → asume 20xx)
  const dmy2 = noTime.match(/^(\d{1,2})[\/\-\.](\d{1,2})[\/\-\.](\d{2})$/)
  if (dmy2) return toYMD(dmy2[3], dmy2[2], dmy2[1])

  // YYYY/MM/DD  YYYY.MM.DD
  const ymd = noTime.match(/^(\d{4})[\/\.](\d{1,2})[\/\.](\d{1,2})$/)
  if (ymd) return toYMD(ymd[1], ymd[2], ymd[3])

  // DD-MMM-YYYY  DD/MMM/YYYY  DD MMM YYYY  DD MMM YY
  // ej: "15-abr-2026", "15 Apr 2026", "15 abr 26"
  const dmyWord = noTime.match(/^(\d{1,2})[\s\/\-]([a-záéíóú]+)[\s\/\-](\d{2,4})$/i)
  if (dmyWord) {
    const m = MONTH_INDEX[dmyWord[2].toLowerCase()]
    if (m) return toYMD(dmyWord[3], m, dmyWord[1])
  }

  // MMM DD, YYYY  MMM DD YYYY  MMMM DD YYYY
  // ej: "Apr 15, 2026", "Abril 15 2026"
  const mdyWord = noTime.match(/^([a-záéíóú]+)\s+(\d{1,2}),?\s+(\d{4})$/i)
  if (mdyWord) {
    const m = MONTH_INDEX[mdyWord[1].toLowerCase()]
    if (m) return toYMD(mdyWord[3], m, mdyWord[2])
  }

  return ''
}

export type DateRange = { from: string; to: string }

// ─── Búsqueda semántica de fechas ─────────────────────────────────────────────

type PartialDate = { day?: number; month?: number; year?: number }

/**
 * Intenta extraer componentes de una fecha parcial (sin año, sin día, etc.)
 * para poder compararla semánticamente contra fechas completas.
 *
 * Ejemplos:
 *   "07-mar"    → { day: 7, month: 3 }
 *   "07/03"     → { day: 7, month: 3 }   (DD/MM formato México)
 *   "mar 2025"  → { month: 3, year: 2025 }
 *   "2025-03"   → { month: 3, year: 2025 }
 */
function parsePartialDate(s: string): PartialDate | null {
  const t = s.trim()
  if (!t) return null

  // "07-mar"  "07/mar"  "07 mar"  (día + mes texto)
  const dmWord = t.match(/^(\d{1,2})[\s\/\-]([a-záéíóú]+)$/i)
  if (dmWord) {
    const m = MONTH_INDEX[dmWord[2].toLowerCase()]
    if (m) return { day: Number(dmWord[1]), month: Number(m) }
  }

  // "mar-07"  "mar 07"  (mes texto + día)
  const mdWord = t.match(/^([a-záéíóú]+)[\s\/\-](\d{1,2})$/i)
  if (mdWord) {
    const m = MONTH_INDEX[mdWord[1].toLowerCase()]
    if (m) return { day: Number(mdWord[2]), month: Number(m) }
  }

  // "07/03"  "07-03"  → DD/MM (sin año, formato México)
  const dm = t.match(/^(\d{1,2})[\/\-](\d{1,2})$/)
  if (dm) return { day: Number(dm[1]), month: Number(dm[2]) }

  // "mar 2025"  "marzo-2025"  (mes texto + año)
  const myWord = t.match(/^([a-záéíóú]+)[\s\-](\d{4})$/i)
  if (myWord) {
    const m = MONTH_INDEX[myWord[1].toLowerCase()]
    if (m) return { month: Number(m), year: Number(myWord[2]) }
  }

  // "2025-03"  "2025/03"  (año + mes numérico)
  const ym = t.match(/^(\d{4})[\/\-](\d{1,2})$/)
  if (ym) return { year: Number(ym[1]), month: Number(ym[2]) }

  return null
}

function partialMatchesYMD(p: PartialDate, ymd: string): boolean {
  const [y, m, d] = ymd.split('-').map(Number)
  if (p.year !== undefined && p.year !== y) return false
  if (p.month !== undefined && p.month !== m) return false
  if (p.day !== undefined && p.day !== d) return false
  return true
}

/**
 * Compara un término de búsqueda contra el valor de una celda de forma
 * semántica — "07-mar", "07/03" y "07-03-2025" se consideran el mismo día.
 *
 * Orden de resolución:
 *  1. Si el término parsea como fecha completa  → compara contra fecha normalizada de la celda
 *     Si la celda es un rango                  → verifica si la fecha cae dentro del rango
 *  2. Si el término parsea como fecha parcial   → compara componentes contra fecha de la celda
 *     Si la celda es un rango                  → verifica contra from, to, o cualquier día del rango
 *  3. Fallback                                  → string contains normal
 */
export function cellMatchesTerm(term: string, cellValue: string): boolean {
  const literalMatch = cellValue.toLowerCase().includes(term.toLowerCase())

  // ── Intento 1: término es fecha completa ──────────────────────────────────
  const searchDate = normalizeDate(term)
  if (searchDate) {
    const range = normalizeDateRange(cellValue)
    if (range) return searchDate >= range.from && searchDate <= range.to
    const cellDate = normalizeDate(cellValue)
    if (cellDate) return cellDate === searchDate
    return literalMatch
  }

  // ── Intento 2: término es fecha parcial ───────────────────────────────────
  const partial = parsePartialDate(term)
  if (partial) {
    const range = normalizeDateRange(cellValue)
    if (range) {
      if (partialMatchesYMD(partial, range.from)) return true
      if (partialMatchesYMD(partial, range.to)) return true
      // Si tenemos día+mes, verificar si ese día cae dentro del rango
      if (partial.day !== undefined && partial.month !== undefined) {
        const fromYear = Number(range.from.split('-')[0])
        const toYear = Number(range.to.split('-')[0])
        for (let y = fromYear; y <= toYear; y++) {
          const candidate = `${y}-${pad(partial.month)}-${pad(partial.day)}`
          if (candidate >= range.from && candidate <= range.to) return true
        }
      }
      return false
    }
    const cellDate = normalizeDate(cellValue)
    if (cellDate) return partialMatchesYMD(partial, cellDate)
  }

  // ── Fallback: string contains ─────────────────────────────────────────────
  return literalMatch
}

/**
 * Detecta si un string representa un rango de fechas y lo convierte a
 * { from: 'yyyy-MM-dd', to: 'yyyy-MM-dd' }.
 * Devuelve null si NO es un rango (puede ser una fecha simple).
 *
 * Formatos soportados:
 *   "1-7-03-2025"              → día_ini - día_fin - mes - año (compacto)
 *   "1-7-3-25"                 → igual con año corto
 *   "01-07 mar 2025"           → DD-DD MONTH YEAR
 *   "01–07 marzo 2025"         → con guión largo
 *   "1 al 7 de marzo 2025"     → español natural
 *   "1 al 7 marzo 2025"        → sin "de"
 *   "1 a 7 de marzo 2025"      → variante con "a"
 *   "01/03/2025 - 07/03/2025"  → dos fechas completas con " - "
 *   "2025-03-01 / 2025-03-07"  → dos fechas completas con " / "
 *   "2025-03-01 al 2025-03-07" → dos fechas completas con " al "
 */
export function normalizeDateRange(raw: string): DateRange | null {
  const s = raw.trim()
  if (!s) return null

  // Patrón compacto: "D-D-MM-YYYY" o "D-D-MM-YY"
  // ej: "1-7-03-2025", "15-20-03-25"
  const compact = s.match(/^(\d{1,2})-(\d{1,2})-(\d{1,2})-(\d{2,4})$/)
  if (compact) {
    const [, d1, d2, m, y] = compact
    return { from: toYMD(y, m, d1), to: toYMD(y, m, d2) }
  }

  // "DD-DD MONTH YEAR" o "DD–DD MONTH YEAR"
  // ej: "01-07 mar 2025", "1–7 marzo 2025"
  const ddMonth = s.match(/^(\d{1,2})[-–](\d{1,2})\s+([a-záéíóú]+)\s+(\d{2,4})$/i)
  if (ddMonth) {
    const [, d1, d2, mWord, y] = ddMonth
    const m = MONTH_INDEX[mWord.toLowerCase()]
    if (m) return { from: toYMD(y, m, d1), to: toYMD(y, m, d2) }
  }

  // "D al D de MONTH YEAR" / "D a D MONTH YEAR"
  // ej: "1 al 7 de marzo 2025", "1 a 7 marzo 2025"
  const dalD = s.match(/^(\d{1,2})\s+a(?:l)?\s+(\d{1,2})\s+(?:de\s+)?([a-záéíóú]+)\s+(\d{2,4})$/i)
  if (dalD) {
    const [, d1, d2, mWord, y] = dalD
    const m = MONTH_INDEX[mWord.toLowerCase()]
    if (m) return { from: toYMD(y, m, d1), to: toYMD(y, m, d2) }
  }

  // Dos fechas completas separadas por " - ", " / " o " al "
  // ej: "01/03/2025 - 07/03/2025", "2025-03-01 al 2025-03-07"
  const twoFull = s.match(/^(.+?)\s+(?:-|\/|al)\s+(.+)$/)
  if (twoFull) {
    const from = normalizeDate(twoFull[1].trim())
    const to = normalizeDate(twoFull[2].trim())
    if (from && to && from !== to) return { from, to }
  }

  return null
}
