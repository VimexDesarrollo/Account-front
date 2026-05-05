'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { Search, Building2, Users, FileText, TrendingUp, LogOut } from 'lucide-react'

const navItems = [
  { href: '/', icon: Search, label: 'Búsqueda' },
  { href: '/propiedades', icon: Building2, label: 'Propiedades' },
  { href: '/propietarios', icon: Users, label: 'Propietarios' },
  { href: '/estados', icon: FileText, label: 'Estados' },
  { href: '/tipo-de-cambio', icon: TrendingUp, label: 'T. Cambio' },
]

export function Sidebar() {
  const pathname = usePathname()
  const router = useRouter()

  function handleLogout() {
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
    router.push('/login')
  }

  return (
    <aside className="w-16 flex-shrink-0 bg-slate-900 border-r border-slate-800 flex flex-col items-center py-4 gap-1">
      {/* Logo */}
      <div className="w-9 h-9 rounded-lg bg-primary-700 flex items-center justify-center mb-6 flex-shrink-0">
        <span className="text-lg font-bold text-white">V</span>
      </div>

      {navItems.map(({ href, icon: Icon, label }) => {
        const isActive = pathname === href
        return (
          <Link
            key={href}
            href={href}
            title={label}
            className={[
              'flex flex-col items-center gap-1 px-1 py-2.5 rounded-xl w-12 transition-colors select-none',
              isActive
                ? 'bg-primary-800/40 text-primary-300'
                : 'text-slate-500 hover:text-slate-200 hover:bg-slate-800',
            ].join(' ')}
          >
            <Icon className="w-5 h-5" />
            <span className="text-[9px] font-semibold leading-none tracking-wide text-center">
              {label}
            </span>
          </Link>
        )
      })}

      {/* Logout — al fondo */}
      <div className="mt-auto">
        <button
          onClick={handleLogout}
          title="Cerrar sesión"
          className="flex flex-col items-center gap-1 px-1 py-2.5 rounded-xl w-12 text-slate-500 hover:text-red-400 hover:bg-slate-800 transition-colors"
        >
          <LogOut className="w-5 h-5" />
          <span className="text-[9px] font-semibold leading-none tracking-wide">Salir</span>
        </button>
      </div>
    </aside>
  )
}
