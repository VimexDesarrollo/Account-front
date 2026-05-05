export function formatPhone(raw: string): string {
  if (!raw || !raw.trim()) return ''
  const digits = raw.replace(/\D/g, '')
  if (digits.length < 7) return raw.trim()

  // US / Canada: 11 digits starting with 1
  if (digits.length === 11 && digits.startsWith('1')) {
    const d = digits.slice(1)
    return `+1 (${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`
  }
  // Russia: 11 digits starting with 7
  if (digits.length === 11 && digits.startsWith('7')) {
    const d = digits.slice(1)
    return `+7 (${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`
  }
  // Poland: 11 digits starting with 48
  if (digits.length === 11 && digits.startsWith('48')) {
    const d = digits.slice(2)
    return `+48 ${d.slice(0, 3)} ${d.slice(3, 6)} ${d.slice(6)}`
  }
  // Colombia: 12 digits starting with 57
  if (digits.length === 12 && digits.startsWith('57')) {
    const d = digits.slice(2)
    return `+57 ${d.slice(0, 3)} ${d.slice(3, 6)} ${d.slice(6)}`
  }
  // Mexico with country code: 12 digits starting with 52
  if (digits.length === 12 && digits.startsWith('52')) {
    const d = digits.slice(2) // 10 local digits
    return `+52 ${d.slice(0, 3)} ${d.slice(3, 6)} ${d.slice(6)}`
  }
  // North America / Mexico without country code: 10 digits
  if (digits.length === 10) {
    return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`
  }

  return raw.trim()
}

export function getLanguageLabel(language: string) {
  if (language === 'es') return 'Español'
  if (language === 'en') return 'Inglés'
  return language
}

export function getCompanyFilterLabel(company: string) {
  if (company === '') return 'Todas'
  if (company === 'vimex') return 'Vimex'
  return 'Stella'
}
