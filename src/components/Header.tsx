'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { User, LogOut, Settings, History } from 'lucide-react'
import type { User as UserType } from '@/types'

interface HeaderProps {
  user?: UserType
  onLogout?: () => void
  pageTitle?: string
  pageSubtitle?: string
}

export const Header: React.FC<HeaderProps> = ({ user, onLogout, pageTitle, pageSubtitle }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  return (
    <header className="sticky top-0 z-40 bg-slate-950 border-b border-slate-800 shadow-sm-dark">
      <div className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo, marca y título de pantalla */}
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
              <div className="w-10 h-10 bg-gradient-to-br from-primary-600 to-primary-700 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">V</span>
              </div>
              <span className="font-display font-bold text-xl text-slate-100 hidden sm:inline">Vimex</span>
            </Link>
            {pageTitle && (
              <div className="hidden sm:block">
                <h1 className="text-lg font-semibold text-slate-100">{pageTitle}</h1>
                {pageSubtitle && (
                  <p className="text-xs text-slate-400 mt-1 max-w-xs">
                    {pageSubtitle}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Espacio flexible */}
          <div className="flex-1 mx-8" />

          {/* Menú de usuario */}
          <div className="relative">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-slate-800 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500"
              aria-label="Menú de usuario"
            >
              {user?.avatar ? (
                <img
                  src={user.avatar}
                  alt={user.firstName}
                  className="w-8 h-8 rounded-full object-cover"
                />
              ) : (
                <div className="w-8 h-8 rounded-full bg-primary-700 flex items-center justify-center">
                  <span className="text-sm font-semibold text-primary-50">
                    {user?.firstName?.[0]}{user?.lastName?.[0]}
                  </span>
                </div>
              )}
              <span className="text-sm font-medium text-slate-100 hidden sm:inline">
                {user?.firstName}
              </span>
              <svg
                className={`w-4 h-4 text-slate-300 transition-transform ${isMenuOpen ? 'rotate-180' : ''}`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 14l-7 7m0 0l-7-7m7 7V3"
                />
              </svg>
            </button>

            {/* Dropdown menu */}
            {isMenuOpen && (
              <div className="absolute right-0 mt-2 w-48 bg-slate-950 rounded-lg shadow-lg-dark border border-slate-800 overflow-hidden animate-fade-in">
                <div className="px-4 py-3 border-b border-slate-800">
                  <p className="text-sm font-semibold text-slate-100">
                    {user?.firstName} {user?.lastName}
                  </p>
                  <p className="text-xs text-slate-400 mt-1">{user?.email}</p>
                  {user?.role && (
                    <span className="inline-block mt-2 text-xs font-medium px-2.5 py-0.5 rounded-full bg-primary-700 text-primary-50">
                      {user.role}
                    </span>
                  )}
                </div>

                <nav className="py-2">
                  <button className="w-full px-4 py-2 text-left text-sm text-slate-200 hover:bg-slate-800 flex items-center gap-2 transition-colors">
                    <History className="w-4 h-4 text-slate-300" />
                    Historial
                  </button>
                  {user?.role !== 'contadora' && (
                    <Link
                      href="/ajustes/categorias"
                      onClick={() => setIsMenuOpen(false)}
                      className="w-full px-4 py-2 text-left text-sm text-slate-200 hover:bg-slate-800 flex items-center gap-2 transition-colors"
                    >
                      <Settings className="w-4 h-4 text-slate-300" />
                      Categorías de gasto
                    </Link>
                  )}
                </nav>

                <div className="border-t border-slate-800 p-2">
                  <button
                    onClick={() => {
                      setIsMenuOpen(false)
                      onLogout?.()
                    }}
                    className="w-full px-4 py-2 text-left text-sm text-danger-300 hover:bg-red-900 flex items-center gap-2 transition-colors rounded-md font-medium"
                  >
                    <LogOut className="w-4 h-4" />
                    Cerrar sesión
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}
