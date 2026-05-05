'use client'

import React from 'react'
import { DollarSign, TrendingUp } from 'lucide-react'

interface SummaryCardProps {
  totalAmount: number
  matchesCount: number
  filesCount: number
  currency?: string
  isLoading?: boolean
}

export const SummaryCard: React.FC<SummaryCardProps> = ({
  totalAmount,
  matchesCount,
  filesCount,
  currency = 'USD',
  isLoading = false,
}) => {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: 'MXN',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount)
  }

  return (
    <div className="card p-6 bg-slate-900 border border-slate-800">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Total de coincidencias */}
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-lg bg-primary-700 flex items-center justify-center flex-shrink-0">
            <TrendingUp className="w-6 h-6 text-primary-50" />
          </div>
          <div>
            <p className="text-xs uppercase tracking-wider font-semibold text-slate-400">
              Coincidencias
            </p>
            {isLoading ? (
              <div className="h-8 w-16 bg-slate-800 rounded mt-1 animate-pulse" />
            ) : (
              <p className="text-2xl font-bold text-slate-100 font-display">
                {matchesCount}
              </p>
            )}
          </div>
        </div>

        {/* Total en archivos */}
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-lg bg-success-700 flex items-center justify-center flex-shrink-0">
            <svg
              className="w-6 h-6 text-success-50"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z"
              />
            </svg>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wider font-semibold text-slate-400">
              Archivos
            </p>
            {isLoading ? (
              <div className="h-8 w-16 bg-slate-800 rounded mt-1 animate-pulse" />
            ) : (
              <p className="text-2xl font-bold text-slate-100 font-display">
                {filesCount}
              </p>
            )}
          </div>
        </div>

        {/* Importe total */}
        <div className="flex items-start gap-4 md:col-span-1">
          <div className="w-12 h-12 rounded-lg bg-warning-600 flex items-center justify-center flex-shrink-0">
            <DollarSign className="w-6 h-6 text-slate-950" />
          </div>
          <div>
            <p className="text-xs uppercase tracking-wider font-semibold text-slate-400">
              Total
            </p>
            {isLoading ? (
              <div className="h-8 w-24 bg-slate-800 rounded mt-1 animate-pulse" />
            ) : (
              <p className="text-2xl font-bold font-mono text-slate-100">
                {formatCurrency(totalAmount)}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
