'use client'

import { Check } from 'lucide-react'

type ChoiceCheckboxProps = {
  checked: boolean
  onChange: (checked: boolean) => void
  title: string
  description?: string
}

export function ChoiceCheckbox({
  checked,
  onChange,
  title,
  description,
}: ChoiceCheckboxProps) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={[
        'w-full rounded-2xl border p-3 text-left transition-colors',
        checked
          ? 'border-primary-500/60 bg-primary-950/20'
          : 'border-slate-700 bg-slate-950/50 hover:border-slate-500',
      ].join(' ')}
    >
      <span className="flex items-start gap-3">
        <span
          className={[
            'mt-0.5 flex h-5 w-5 items-center justify-center rounded-md border transition-colors',
            checked
              ? 'border-primary-500 bg-primary-600 text-white'
              : 'border-slate-600 bg-slate-800 text-transparent',
          ].join(' ')}
        >
          <Check className="h-3.5 w-3.5" />
        </span>
        <span>
          <span className="block text-sm text-slate-200">{title}</span>
          {description && <span className="mt-1 block text-[11px] text-slate-500">{description}</span>}
        </span>
      </span>
    </button>
  )
}
