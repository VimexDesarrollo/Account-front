'use client'

import { useEffect } from 'react'
import { useQueryClient } from '@tanstack/react-query'

export function AuthBootstrap() {
  const queryClient = useQueryClient()

  useEffect(() => {
    if (typeof window === 'undefined') return

    const hash = window.location.hash.replace(/^#/, '')

    if (hash) {
      const fragment = new URLSearchParams(hash)
      const access = fragment.get('access')
      const refresh = fragment.get('refresh')

      if (access && refresh) {
        try {
          localStorage.setItem('auth_token', access)
          localStorage.setItem('refresh_token', refresh)
          window.dispatchEvent(new Event('vimex-auth-changed'))
          queryClient.invalidateQueries({ queryKey: ['current-user'] })
          queryClient.invalidateQueries({ queryKey: ['spreadsheets'] })
          window.history.replaceState({}, '', window.location.pathname + window.location.search)
        } catch {
          // localStorage not available (incognito or storage disabled)
        }

        if (window.location.pathname === '/login') {
          window.location.replace('/')
        }
        return
      }
    }

    // Fallback: if beforeInteractive script already saved the token and set the flag
    const shouldRedirect = sessionStorage.getItem('vimex-post-auth-redirect') === '1'
    const hasToken = !!localStorage.getItem('auth_token')

    if (shouldRedirect && hasToken && window.location.pathname === '/login') {
      sessionStorage.removeItem('vimex-post-auth-redirect')
      window.location.replace('/')
    }
  }, [queryClient])

  return null
}
