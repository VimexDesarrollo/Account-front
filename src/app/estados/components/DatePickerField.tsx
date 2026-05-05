'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react'
import { DayPicker } from 'react-day-picker'
import { es } from 'date-fns/locale'
import { format, isValid, parse } from 'date-fns'

type DatePickerFieldProps = {
  label: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  required?: boolean
  minDate?: string | null
  maxDate?: string | null
}

function parseDateValue(value: string) {
  if (!value) return undefined
  const parsed = parse(value, 'yyyy-MM-dd', new Date())
  return isValid(parsed) ? parsed : undefined
}

export function DatePickerField({
  label,
  value,
  onChange,
  placeholder = 'Selecciona una fecha',
  required = false,
  minDate,
  maxDate,
}: DatePickerFieldProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [openDirection, setOpenDirection] = useState<'down' | 'up'>('down')
  const containerRef = useRef<HTMLDivElement>(null)

  const selectedDate = useMemo(() => parseDateValue(value), [value])

  useEffect(() => {
    if (!isOpen) return

    const rect = containerRef.current?.getBoundingClientRect()
    if (rect) {
      const estimatedCalendarHeight = 320
      const spaceBelow = window.innerHeight - rect.bottom
      const spaceAbove = rect.top
      setOpenDirection(
        spaceBelow < estimatedCalendarHeight && spaceAbove > spaceBelow ? 'up' : 'down',
      )
    }

    function handlePointerDown(event: MouseEvent) {
      if (!containerRef.current?.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handlePointerDown)
    return () => document.removeEventListener('mousedown', handlePointerDown)
  }, [isOpen])

  return (
    <div ref={containerRef} className="relative">
      <label className="block text-[11px] text-slate-500 mb-1">
        {label}
        {required ? ' *' : ''}
      </label>

      <button
        type="button"
        onClick={() => setIsOpen((current) => !current)}
        className={[
          'w-full rounded-xl border px-3 py-2.5 text-left transition-all duration-200 ease-out',
          'bg-slate-800 border-slate-700 hover:border-primary-500/60 hover:bg-slate-800/90 hover:-translate-y-px hover:shadow-sm',
          'focus:outline-none focus:border-primary-600 focus:ring-2 focus:ring-primary-500/40',
          'active:translate-y-0 active:scale-[0.995]',
        ].join(' ')}
      >
        <span className="flex items-center justify-between gap-3">
          <span className={value ? 'text-sm text-slate-100' : 'text-sm text-slate-500'}>
            {selectedDate ? format(selectedDate, 'dd MMM yyyy', { locale: es }) : placeholder}
          </span>
          <CalendarDays className="h-4 w-4 text-primary-300" />
        </span>
      </button>

      {isOpen && (
        <div
          className={[
            'absolute left-0 z-40 rounded-2xl border border-slate-700 bg-slate-950 p-3 shadow-2xl',
            openDirection === 'down'
              ? 'top-[calc(100%+0.5rem)]'
              : 'bottom-[calc(100%+0.5rem)]',
          ].join(' ')}
        >
          <DayPicker
            locale={es}
            mode="single"
            selected={selectedDate}
            disabled={[
              ...(minDate ? [{ before: parseDateValue(minDate)! }] : []),
              ...(maxDate ? [{ after: parseDateValue(maxDate)! }] : []),
            ]}
            onSelect={(date) => {
              onChange(date ? format(date, 'yyyy-MM-dd') : '')
              if (date) setIsOpen(false)
            }}
            className="vimex-calendar text-slate-100"
            classNames={{
              root: 'text-slate-100',
              button_previous: 'inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-slate-300 hover:border-primary-500 hover:text-primary-200',
              button_next: 'inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-slate-300 hover:border-primary-500 hover:text-primary-200',
              day_button: 'inline-flex items-center justify-center',
              selected: 'bg-primary-700 rounded-lg text-white',
              outside: 'text-slate-700',
              disabled: 'text-slate-800',
            }}
            components={{
              Chevron: ({ orientation, className }) =>
                orientation === 'left' ? (
                  <ChevronLeft className={className} />
                ) : (
                  <ChevronRight className={className} />
                ),
            }}
          />
        </div>
      )}
    </div>
  )
}
