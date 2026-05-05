import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { SearchBar } from '@/components/SearchBar'

describe('SearchBar', () => {
  it('calls onChange on every keystroke', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()

    render(<SearchBar onChange={onChange} />)

    const input = screen.getByPlaceholderText(/filtrar archivos/i)
    await user.type(input, 'egresos')

    expect(onChange).toHaveBeenLastCalledWith('egresos')
  })

  it('clears the input when X button is clicked', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()

    render(<SearchBar onChange={onChange} />)

    const input = screen.getByPlaceholderText(/filtrar archivos/i)
    await user.type(input, 'test')
    await user.click(screen.getByLabelText('Limpiar búsqueda'))

    expect(onChange).toHaveBeenLastCalledWith('')
    expect(input).toHaveValue('')
  })
})
