export function fmtCurrency(value: string | number, currency: string) {
  const num = typeof value === 'string' ? parseFloat(value) : value
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
  }).format(num)
}

export function fmtDate(d: string | null) {
  if (!d) return ''
  const [y, m, day] = d.split('-')
  return `${day}/${m}/${y}`
}

export function periodLabel(start: string) {
  const s = new Date(start + 'T00:00:00')
  return s.toLocaleDateString('es-MX', { month: 'long', year: 'numeric' })
}

export function periodRangeLabel(start: string | null, end: string | null) {
  if (!start || !end) return 'Periodo no definido'
  return `${fmtDate(start)} - ${fmtDate(end)}`
}

export function getFirstErrorMessage(
  errorData: any,
  fallback: string,
  preferredKeys: string[] = [],
) {
  for (const key of preferredKeys) {
    const candidate = errorData?.[key]?.[0]
    if (candidate) return String(candidate)
  }

  if (errorData?.non_field_errors?.[0]) {
    return String(errorData.non_field_errors[0])
  }

  const firstValue = Object.values(errorData ?? {})[0]
  if (Array.isArray(firstValue) && firstValue[0]) {
    return String(firstValue[0])
  }
  if (firstValue) {
    return String(firstValue)
  }

  return fallback
}
