import * as XLSX from 'xlsx'
import type { Property, PropertyForm } from './types'
import { COMPANY_LABELS } from './constants'

export function formFromProperty(p: Property): PropertyForm {
  return {
    name: p.name,
    company: p.company,
    property_id: p.property_id,
    nom_code: p.nom_code,
    reservation_code: p.reservation_code,
    city: p.city,
    address: p.address,
    maps_link: p.maps_link,
    is_active: p.is_active,
    owner: p.owner_id ?? '',
  }
}

export function exportToExcel(properties: Property[], filtered: boolean) {
  const rows = properties.map(p => ({
    'ID':                p.property_id || '',
    'Nombre':            p.name,
    'Empresa':           COMPANY_LABELS[p.company],
    'NOM Code':          p.nom_code || '',
    'Código de reserva': p.reservation_code || '',
    'Ciudad':            p.city || '',
    'Dirección':         p.address || '',
    'Link Maps':         p.maps_link || '',
    'Propietario':       p.owner_name || '',
    'Idioma':            p.owner_language === 'es' ? 'Español' : p.owner_language === 'en' ? 'Inglés' : '',
    'Estado':            p.is_active ? 'Activa' : 'Inactiva',
  }))

  const ws = XLSX.utils.json_to_sheet(rows)
  ws['!cols'] = [10, 36, 10, 14, 28, 20, 36, 42, 36, 10, 10].map(w => ({ wch: w }))

  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, 'Propiedades')

  const date = new Date().toISOString().slice(0, 10)
  XLSX.writeFile(wb, filtered ? `propiedades-filtradas-${date}.xlsx` : `propiedades-${date}.xlsx`)
}
