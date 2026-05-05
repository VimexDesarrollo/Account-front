import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { ConfirmModal } from '../StatementModals'

const basePayload = {
  title: 'Confirmar acción',
  message: '¿Estás seguro de esta acción?',
  confirmLabel: 'Confirmar',
  confirmVariant: 'danger' as const,
  onConfirm: vi.fn().mockResolvedValue(undefined),
}

describe('ConfirmModal', () => {
  it('renders nothing when open is false', () => {
    const { container } = render(
      <ConfirmModal open={false} payload={basePayload} onClose={vi.fn()} />
    )
    expect(container.firstChild).toBeNull()
  })

  it('renders nothing when payload is null', () => {
    const { container } = render(
      <ConfirmModal open={true} payload={null} onClose={vi.fn()} />
    )
    expect(container.firstChild).toBeNull()
  })

  it('renders title, message, and confirm label', () => {
    render(<ConfirmModal open={true} payload={basePayload} onClose={vi.fn()} />)
    expect(screen.getByText('Confirmar acción')).toBeInTheDocument()
    expect(screen.getByText('¿Estás seguro de esta acción?')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Confirmar' })).toBeInTheDocument()
  })

  it('calls onClose when Cancelar is clicked without calling onConfirm', () => {
    const onClose = vi.fn()
    const onConfirm = vi.fn()
    render(
      <ConfirmModal
        open={true}
        payload={{ ...basePayload, onConfirm }}
        onClose={onClose}
      />
    )
    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }))
    expect(onClose).toHaveBeenCalledOnce()
    expect(onConfirm).not.toHaveBeenCalled()
  })

  it('calls onConfirm and then onClose when confirm button is clicked', async () => {
    const onClose = vi.fn()
    const onConfirm = vi.fn().mockResolvedValue(undefined)
    render(
      <ConfirmModal
        open={true}
        payload={{ ...basePayload, onConfirm }}
        onClose={onClose}
      />
    )
    fireEvent.click(screen.getByRole('button', { name: 'Confirmar' }))
    await waitFor(() => expect(onClose).toHaveBeenCalledOnce())
    expect(onConfirm).toHaveBeenCalledOnce()
  })

  it('disables buttons while pending', async () => {
    let resolve: () => void
    const onConfirm = vi.fn(
      () => new Promise<void>((res) => { resolve = res })
    )
    render(
      <ConfirmModal
        open={true}
        payload={{ ...basePayload, onConfirm }}
        onClose={vi.fn()}
      />
    )
    fireEvent.click(screen.getByRole('button', { name: 'Confirmar' }))
    // while pending the label changes to "Confirmar…"
    await waitFor(() => {
      expect(screen.getByText('Confirmar…').closest('button')).toBeDisabled()
      expect(screen.getByRole('button', { name: 'Cancelar' })).toBeDisabled()
    })
    resolve!()
  })

  it('stays open (does not call onClose) when onConfirm rejects', async () => {
    const onClose = vi.fn()
    const onConfirm = vi.fn().mockRejectedValue(new Error('network error'))
    render(
      <ConfirmModal
        open={true}
        payload={{ ...basePayload, onConfirm }}
        onClose={onClose}
      />
    )
    fireEvent.click(screen.getByRole('button', { name: 'Confirmar' }))
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Confirmar' })).not.toBeDisabled()
    )
    expect(onClose).not.toHaveBeenCalled()
  })

  it('re-enables buttons after onConfirm rejects', async () => {
    const onConfirm = vi.fn().mockRejectedValue(new Error('fail'))
    render(
      <ConfirmModal
        open={true}
        payload={{ ...basePayload, onConfirm }}
        onClose={vi.fn()}
      />
    )
    fireEvent.click(screen.getByRole('button', { name: 'Confirmar' }))
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Confirmar' })).not.toBeDisabled()
    )
    expect(screen.getByRole('button', { name: 'Cancelar' })).not.toBeDisabled()
  })
})
