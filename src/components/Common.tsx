'use client'

import React from 'react'
import { ReactNode } from 'react'

interface CardProps {
  children: ReactNode
  className?: string
  interactive?: boolean
}

export const Card: React.FC<CardProps> = ({
  children,
  className = '',
  interactive = false,
}) => {
  return (
    <div
      className={`${
        interactive ? 'card-interactive' : 'card'
      } p-6 ${className}`}
    >
      {children}
    </div>
  )
}

interface ToastProps {
  variant?: 'success' | 'error' | 'warning' | 'info'
  title: string
  message?: string
  onClose?: () => void
}

export const Toast: React.FC<ToastProps> = ({
  variant = 'info',
  title,
  message,
  onClose,
}) => {
  const variantStyles = {
    success: 'bg-success-50 border-success-200 text-success-900',
    error: 'bg-danger-50 border-danger-200 text-danger-900',
    warning: 'bg-warning-50 border-warning-200 text-warning-900',
    info: 'bg-primary-50 border-primary-200 text-primary-900',
  }

  const iconVariant = {
    success: '✓',
    error: '✕',
    warning: '⚠',
    info: 'ℹ',
  }

  return (
    <div className={`card border ${variantStyles[variant]} p-4 flex items-start gap-3 mb-4`}>
      <span className="text-lg font-bold flex-shrink-0">{iconVariant[variant]}</span>
      <div className="flex-1">
        <h4 className="font-semibold text-sm text-slate-100">{title}</h4>
        {message && <p className="text-sm opacity-80 mt-1 text-slate-300">{message}</p>}
      </div>
      {onClose && (
        <button
          onClick={onClose}
          className="flex-shrink-0 hover:opacity-70 transition-opacity text-slate-300"
        >
          ✕
        </button>
      )}
    </div>
  )
}

interface ModalProps {
  isOpen: boolean
  onClose: () => void
  title: string
  children: ReactNode
  footer?: ReactNode
}

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  children,
  footer,
}) => {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 animate-fade-in">
      <div className="bg-slate-900 rounded-lg shadow-xl-dark max-w-md w-full mx-4 animate-slide-in border border-slate-800">
        <div className="flex items-center justify-between p-6 border-b border-slate-800">
          <h2 className="text-lg font-bold text-slate-100 font-display">{title}</h2>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-200 transition-colors"
          >
            ✕
          </button>
        </div>
        <div className="p-6 text-slate-100">{children}</div>
        {footer && <div className="border-t border-slate-800 p-6">{footer}</div>}
      </div>
    </div>
  )
}
