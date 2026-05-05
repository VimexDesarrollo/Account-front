import { render, screen, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import LoginPage from '@/app/login/page'

vi.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams(),
}))

describe('LoginPage', () => {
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
    localStorage.clear()
    vi.restoreAllMocks()
  })

  it('renders a direct browser link to the backend Google login route', async () => {
    renderWithQueryClient(<LoginPage />)

    const link = await screen.findByRole('link', { name: /continuar con google/i })
    expect(link).toHaveAttribute('href', 'http://localhost:8000/auth/google/login/')
  })

  it('stores tokens from the callback hash and redirects to the panel', async () => {
    window.location.hash = '#access=test-access-token&refresh=test-refresh-token'

    renderWithQueryClient(<LoginPage />)

    await waitFor(() => {
      expect(localStorage.getItem('auth_token')).toBe('test-access-token')
      expect(localStorage.getItem('refresh_token')).toBe('test-refresh-token')
    })

    expect(screen.getByText(/entrando al panel/i)).toBeInTheDocument()
  })
})
