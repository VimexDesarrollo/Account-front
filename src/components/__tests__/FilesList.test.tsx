import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { FilesList } from '@/components/FilesList'
import type { GoogleSheet } from '@/types'

const files: GoogleSheet[] = [
  {
    id: '1',
    name: 'Housekeeping ENE 2025',
    category: 'Limpieza',
    month: 'Enero',
    fileCount: 3,
    url: 'https://drive.google.com/file-1',
    coincidences: 3,
  },
]

describe('FilesList', () => {
  it('renders the empty state when there are no files', () => {
    render(<FilesList files={[]} onSelect={vi.fn()} />)

    expect(screen.getByText(/no se encontraron archivos/i)).toBeInTheDocument()
  })

  it('selects a file and keeps the Drive action isolated from row selection', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    const onOpenInDrive = vi.fn()

    render(
      <FilesList
        files={files}
        selectedId="1"
        onSelect={onSelect}
        onOpenInDrive={onOpenInDrive}
      />,
    )

    await user.click(screen.getByText('Housekeeping ENE 2025'))
    expect(onSelect).toHaveBeenCalledWith('1')

    await user.click(screen.getByTitle(/abrir en google drive/i))
    expect(onOpenInDrive).toHaveBeenCalledWith(files[0])
    expect(onSelect).toHaveBeenCalledTimes(1)
  })
})
