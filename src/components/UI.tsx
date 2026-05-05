import React from 'react'
import clsx from 'clsx'

interface LoaderProps {
  size?: 'sm' | 'md' | 'lg'
  variant?: 'primary' | 'secondary'
}

export const Loader: React.FC<LoaderProps> = ({ size = 'md', variant = 'primary' }) => {
  return (
    <div
      className={clsx(
        'border-2 border-current rounded-full animate-spin',
        {
          'w-4 h-4 border-t-transparent': size === 'sm',
          'w-6 h-6 border-t-transparent': size === 'md',
          'w-8 h-8 border-t-transparent': size === 'lg',
        },
        {
          'text-primary-500': variant === 'primary',
          'text-slate-500': variant === 'secondary',
        },
      )}
    />
  )
}

interface EmptyStateProps {
  icon?: React.ReactNode
  title: string
  description?: string
  action?: React.ReactNode
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  action,
}) => {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-center">
      {icon && <div className="mb-4 text-slate-300">{icon}</div>}
      <h3 className="text-lg font-semibold text-slate-100 mb-2">{title}</h3>
      {description && <p className="text-slate-400 mb-4">{description}</p>}
      {action && <div>{action}</div>}
    </div>
  )
}
