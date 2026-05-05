// Tipos para las búsquedas y datos
export interface Property {
  id: string
  code: string
  name: string
}

export interface GoogleSheet {
  id: string
  name: string
  modifiedTime?: string
  size?: string
  owners?: Array<{ displayName: string; emailAddress: string }>
  webViewLink?: string
  // Frontend-specific fields
  category?: string
  month?: string
  fileCount?: number
  url?: string
  coincidences?: number
}

export interface SheetTab {
  name: string
  gid?: number
  rows: ResultRow[]
  matches: number
}

export interface SearchResult {
  sheetId: string
  sheetName: string
  rows: ResultRow[]
  sheets: SheetTab[]
  total: number
  matches: number
}

export interface ResultRow {
  rowId: number
  sheetsUrl?: string
  columns: Record<string, unknown>
  highlighted: boolean
  amount?: number
}

export interface SearchHistory {
  id: string
  propertyCode: string
  timestamp: string
  filesFound: number
  totalAmount: number
}

export interface User {
  id: string
  firstName: string
  lastName: string
  email: string
  role: 'superadmin' | 'admin' | 'contadora'
  avatar?: string
}
