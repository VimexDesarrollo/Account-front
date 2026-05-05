import { render, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AuthBootstrap } from '@/components/AuthBootstrap'

describe('AuthBootstrap', () => {
  const renderWithQueryClient = (ui: React.ReactElement) => {
    const queryClient = new QueryClient({
      defaultOptions: {
        queries: { retry: false },
      },
    })

    return render(
      <QueryClientProvider client={queryClient}>
        {ui}
      </QueryClientProvider>,
    )
  }

  afterEach(() => {
    window.location.hash = ''
    window.history.replaceState({}, '', '/')
    localStorage.clear()
  })

  it('persists callback tokens found in the url hash', async () => {
    window.history.replaceState({}, '', '/login#access=boot-access&refresh=boot-refresh')

    renderWithQueryClient(<AuthBootstrap />)

    await waitFor(() => {
      expect(localStorage.getItem('auth_token')).toBe('boot-access')
      expect(localStorage.getItem('refresh_token')).toBe('boot-refresh')
    })
  })
})
