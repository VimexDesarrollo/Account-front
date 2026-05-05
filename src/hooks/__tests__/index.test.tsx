import { act, renderHook, waitFor } from '@testing-library/react'
import { useDebounce, useFetch, useToast } from '@/hooks'

describe('hooks', () => {
  it('debounces updates until the configured delay passes', () => {
    vi.useFakeTimers()

    const { result, rerender } = renderHook(
      ({ value, delay }) => useDebounce(value, delay),
      { initialProps: { value: 'PALM', delay: 300 } },
    )

    rerender({ value: 'PALM77', delay: 300 })
    expect(result.current).toBe('PALM')

    act(() => {
      vi.advanceTimersByTime(300)
    })

    expect(result.current).toBe('PALM77')
    vi.useRealTimers()
  })

  it('adds and removes toasts', () => {
    const { result } = renderHook(() => useToast())

    let toastId = ''
    act(() => {
      toastId = result.current.addToast('success', 'Búsqueda lista', 'Se encontraron resultados', 0)
    })

    expect(result.current.toasts).toHaveLength(1)
    expect(result.current.toasts[0]).toMatchObject({
      id: toastId,
      variant: 'success',
      title: 'Búsqueda lista',
    })

    act(() => {
      result.current.removeToast(toastId)
    })

    expect(result.current.toasts).toHaveLength(0)
  })

  it('fetches and stores remote data successfully', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ total: 3 }),
    })

    vi.stubGlobal('fetch', fetchMock)

    const { result } = renderHook(() => useFetch<{ total: number }>('/api/search'))

    await waitFor(() => expect(result.current.loading).toBe(false))

    expect(fetchMock).toHaveBeenCalledWith('/api/search', undefined)
    expect(result.current.data).toEqual({ total: 3 })
    expect(result.current.error).toBeNull()
  })
})
