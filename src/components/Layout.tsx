'use client'

import React, { ReactNode } from 'react'
import { Header } from './Header'
import { useCallback, useState } from 'react'
import type { User } from '@/types'

interface LayoutProps {
  children: ReactNode
  user?: User
}

export const Layout: React.FC<LayoutProps> = ({ children, user }) => {
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false)

  const handleLogout = useCallback(() => {
    // Implementar lógica de logout
    setIsLogoutModalOpen(true)
  }, [])

  return (
    <div className="h-screen flex flex-col bg-slate-950">
      <Header user={user} onLogout={handleLogout} />
      <div className="flex-1 overflow-hidden">{children}</div>
    </div>
  )
}
