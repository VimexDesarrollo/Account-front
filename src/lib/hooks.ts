import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { googleAuthApi, spreadsheetsApi, healthApi } from '@/lib/services'

const readAuthToken = () => {
  if (typeof window === 'undefined') return null
  return localStorage.getItem('auth_token')
}

const useHasAuthToken = () => {
  const [hasToken, setHasToken] = useState<boolean>(() => !!readAuthToken())

  useEffect(() => {
    const syncAuthToken = () => setHasToken(!!readAuthToken())

    syncAuthToken()
    window.addEventListener('storage', syncAuthToken)
    window.addEventListener('vimex-auth-changed', syncAuthToken)

    return () => {
      window.removeEventListener('storage', syncAuthToken)
      window.removeEventListener('vimex-auth-changed', syncAuthToken)
    }
  }, [])

  return hasToken
}

// Health check
export const useHealthCheck = () => {
  return useQuery({
    queryKey: ['health'],
    queryFn: healthApi.check,
    staleTime: 1000 * 60 * 5, // 5 minutes
  })
}

// Google Auth
export const useGoogleLogin = () => {
  return useQuery({
    queryKey: ['google-login'],
    queryFn: googleAuthApi.getLoginUrl,
    staleTime: 1000 * 60 * 10, // 10 minutes
  })
}

export const useGoogleCallback = () => {
  return useMutation({
    mutationFn: ({ code, state }: { code: string; state: string }) =>
      googleAuthApi.handleCallback(code, state),
  })
}

export const useCurrentUser = () => {
  const hasToken = useHasAuthToken()

  return useQuery({
    queryKey: ['current-user'],
    queryFn: googleAuthApi.getCurrentUser,
    enabled: hasToken,
  })
}

// Spreadsheets
export const useSpreadsheets = (query?: string) => {
  const hasToken = useHasAuthToken()

  return useQuery({
    queryKey: ['spreadsheets', query],
    queryFn: () => spreadsheetsApi.list(query),
    enabled: hasToken,
  })
}

export const useSpreadsheetDetails = (id: string) => {
  const hasToken = useHasAuthToken()

  return useQuery({
    queryKey: ['spreadsheet', id],
    queryFn: () => spreadsheetsApi.getDetails(id),
    enabled: !!id && hasToken,
  })
}

/** Convert a 1-based column number to an Excel column letter (1→A, 26→Z, 27→AA …) */
function colToLetter(col: number): string {
  let letter = ''
  while (col > 0) {
    col--
    letter = String.fromCharCode(65 + (col % 26)) + letter
    col = Math.floor(col / 26)
  }
  return letter
}

/** Build a cell reference string like "B12" from 1-based row and column numbers */
function cellRef(row: number, col: number): string {
  return `${colToLetter(col)}${row}`
}

type SearchArgs = {
  searchTerm: string
  onProgress: (completed: number, total: number, fileName: string, matchedFileId?: string) => void
}

function buildSheets(rawSheets: any[], searchTerm: string, spreadsheetId: string, fallbackUrl: string) {
  return [...(rawSheets ?? [])].reverse().map((sheetData: any) => {
    const gid: number | undefined = sheetData.gid
    return {
      name: sheetData.name,
      gid,
      rows: (sheetData.matches ?? []).map((match: any) => {
        const ref = cellRef(match.row, match.column)
        const sheetsUrl = gid !== undefined
          ? `https://docs.google.com/spreadsheets/d/${spreadsheetId}/edit#gid=${gid}&range=${ref}`
          : fallbackUrl
        return {
          rowId: match.row,
          sheetsUrl,
          columns: {
            '#': ref,
            'Propiedad': searchTerm,
            'Concepto': match.value,
            'Importe': '',
          },
          highlighted: true,
          amount: 0,
        }
      }),
      matches: (sheetData.matches ?? []).length,
    }
  })
}

export const useSpreadsheetSearch = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ searchTerm, onProgress }: SearchArgs) => {
      if (typeof window === 'undefined' || !localStorage.getItem('auth_token')) {
        throw new Error('Not authenticated')
      }

      // 1. Get file list (fast — just metadata)
      const spreadsheets = await spreadsheetsApi.list()
      const total = spreadsheets.length
      let completed = 0

      // Reset cache so stale results from previous search don't show
      queryClient.setQueryData(['spreadsheet-search-results'], [])

      // 2. Search all files in parallel; update cache as each one finishes
      //    so the UI shows results immediately instead of waiting for all files.
      const searchPromises = spreadsheets.map(async (sheet) => {
        try {
          const result = await spreadsheetsApi.search(sheet.id, searchTerm)
          completed++
          const sheets = buildSheets(result.sheets, searchTerm, sheet.id, sheet.webViewLink ?? '')
          const fileResult = {
            sheetId: sheet.id,
            sheetName: sheet.name,
            sheets,
            rows: sheets.flatMap((s) => s.rows),
            total: result.total_matches,
            matches: result.total_matches,
          }
          // Push result into cache immediately — triggers a re-render in the UI
          queryClient.setQueryData(['spreadsheet-search-results'], (prev: any) =>
            [...(prev ?? []), fileResult]
          )
          const matchedId = fileResult.matches > 0 ? fileResult.sheetId : undefined
          onProgress(completed, total, sheet.name, matchedId)
          return fileResult
        } catch {
          completed++
          onProgress(completed, total, sheet.name)
          return null
        }
      })

      const results = await Promise.all(searchPromises)
      return results.filter((r): r is NonNullable<typeof r> => r !== null)
    },
    onSuccess: () => {
      // Cache already updated incrementally inside mutationFn
    },
  })
}
