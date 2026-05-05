import apiClient from '@/lib/api'

// Types
export interface Spreadsheet {
  id: string
  name: string
  modifiedTime: string
  size?: string
  owners?: Array<{ displayName: string; emailAddress: string }>
  webViewLink: string
}

export interface SearchResult {
  spreadsheet_id: string
  spreadsheet_name: string
  matches: Array<{
    row: number
    column: number
    value: string
    sheet: string
  }>
  total_matches: number
  sheets: Array<{
    name: string
    matches: Array<{
      row: number
      column: number
      value: string
      sheet: string
    }>
  }>
}

export interface GoogleOAuthUrl {
  authorization_url: string
  state: string
}

// API Services
export const googleAuthApi = {
  getBrowserLoginUrl: (): string => {
    const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000/api'
    const backendBaseUrl = apiBaseUrl.replace(/\/api\/?$/, '')
    return `${backendBaseUrl}/auth/google/login/`
  },

  getLoginUrl: async (): Promise<GoogleOAuthUrl> => {
    const response = await apiClient.get('/users/auth/google/login/')
    return response.data
  },

  handleCallback: async (code: string, state: string): Promise<{ access: string; refresh: string }> => {
    const response = await apiClient.get('/users/auth/google/callback/', {
      params: { code, state }
    })
    return response.data
  },

  getCurrentUser: async () => {
    const response = await apiClient.get('/users/me/')
    return response.data
  },
}

export const spreadsheetsApi = {
  list: async (query?: string): Promise<Spreadsheet[]> => {
    const response = await apiClient.get('/sheets/', {
      params: query ? { q: query } : undefined
    })
    return response.data
  },

  getDetails: async (id: string): Promise<Spreadsheet> => {
    const response = await apiClient.get(`/sheets/${id}/`)
    return response.data
  },

  rows: async (
    id: string,
    params?: { q?: string; category_id?: number },
  ): Promise<{
    spreadsheet_name: string
    sheets: Array<{ name: string; gid?: number; rows: string[][] }>
    match_counts?: Record<string, number>
  }> => {
    const response = await apiClient.get(`/sheets/${id}/rows/`, { params })
    return response.data
  },

  mapRow: async (row: string[], categoryId: number): Promise<Record<string, string>> => {
    const response = await apiClient.post('/sheets/map-row/', { row, category_id: categoryId })
    return response.data
  },

  search: async (id: string, query: string): Promise<SearchResult> => {
    const response = await apiClient.get(`/sheets/${id}/search/`, {
      params: { q: query }
    })
    return response.data
  },

  bulkSearch: async (query: string): Promise<Array<{
    sheetId: string
    sheetName: string
    mimeType: string
    webViewLink: string
    total_matches: number
    sheets: SearchResult['sheets']
    matches: SearchResult['matches']
  }>> => {
    const response = await apiClient.get('/sheets/search/', {
      params: { q: query }
    })
    return response.data
  },
}

export const expenseCategoriesApi = {
  setFreeze: async (categoryId: number, driveFileId: string, rows: number, cols: number): Promise<void> => {
    await apiClient.patch(`/expense-categories/${categoryId}/files/`, {
      drive_file_id: driveFileId,
      frozen_rows: rows,
      frozen_columns: cols,
    })
  },

  saveStepSequence: async (
    categoryId: number,
    sequence: Array<{ primaryFileId: string | null; fallbackFileId: string | null }>,
  ): Promise<void> => {
    await apiClient.patch(`/expense-categories/${categoryId}/step-sequence/`, { step_sequence: sequence })
  },
}

export const exchangeRatesApi = {
  list: async (month: string) => {
    const response = await apiClient.get('/exchange-rates/', { params: { month } })
    return response.data
  },
  create: async (data: Record<string, unknown>) => {
    const response = await apiClient.post('/exchange-rates/', data)
    return response.data
  },
  update: async (id: number, data: Record<string, unknown>) => {
    const response = await apiClient.patch(`/exchange-rates/${id}/`, data)
    return response.data
  },
  fetchBanxico: async (month: string) => {
    const response = await apiClient.post('/exchange-rates/fetch-banxico/', { month })
    return response.data
  },
}

// ── Owner Sync types ──────────────────────────────────────────────────────────

export type FieldMapping = { column: string; field: string }

export type OwnerSyncConfig = {
  id: number
  drive_file_id: string
  drive_file_name: string
  identifier_column: string
  identifier_type: 'email' | 'property_code' | 'name'
  field_mappings: FieldMapping[]
  updated_at: string
} | null

export type ChangeDetail = {
  field: string
  label: string
  current: string
  incoming: string
}

export type OwnerRef = { id: number; name: string }

export type ExactMatch = {
  row_index: number
  identifier_value: string
  owner: OwnerRef
  changes: ChangeDetail[]
}

export type FuzzyMatch = {
  row_index: number
  identifier_value: string
  suggestions: Array<{ owner: OwnerRef; score: number }>
  changes: ChangeDetail[][]
}

export type NoMatch = {
  row_index: number
  identifier_value: string
}

export type SyncPreviewResult = {
  exact_matches: ExactMatch[]
  fuzzy_matches: FuzzyMatch[]
  no_matches: NoMatch[]
  stats: { exact: number; fuzzy: number; no_match: number }
}

export type ApplyChange = { owner_id: number; updates: Record<string, string> }

// ── ownersApi ─────────────────────────────────────────────────────────────────

export const ownersApi = {
  update: async (id: number, data: Record<string, string>) => {
    const response = await apiClient.patch(`/owners/${id}/`, data)
    return response.data
  },

  syncConfig: async (): Promise<OwnerSyncConfig> => {
    const response = await apiClient.get('/owners/sync/config/')
    return response.data
  },

  saveSyncConfig: async (data: {
    drive_file_id: string
    drive_file_name: string
    identifier_column: string
    identifier_type: string
    field_mappings: FieldMapping[]
  }): Promise<OwnerSyncConfig> => {
    const response = await apiClient.patch('/owners/sync/config/', data)
    return response.data
  },

  syncPreview: async (data: {
    drive_file_id: string
    identifier_column: string
    identifier_type: string
    field_mappings: FieldMapping[]
  }): Promise<SyncPreviewResult> => {
    const response = await apiClient.post('/owners/sync/preview/', data)
    return response.data
  },

  syncApply: async (changes: ApplyChange[]): Promise<{ updated: number }> => {
    const response = await apiClient.post('/owners/sync/apply/', { changes })
    return response.data
  },
}

export const healthApi = {
  check: async (): Promise<{ status: string; service: string }> => {
    const response = await apiClient.get('/health/')
    return response.data
  },
}
