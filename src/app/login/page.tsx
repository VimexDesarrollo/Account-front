'use client'

import React, { Suspense, useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { useQueryClient } from '@tanstack/react-query'
import { AlertCircle, ArrowRight, LockKeyhole, ShieldCheck } from 'lucide-react'
import { googleAuthApi } from '@/lib/services'

function LoginForm() {
  const searchParams = useSearchParams()
  const queryClient = useQueryClient()
  const error = searchParams.get('error')
  const [isCallback, setIsCallback] = useState(false)

  useEffect(() => {
    const hash = window.location.hash.replace(/^#/, '')
    if (!hash) return

    const fragment = new URLSearchParams(hash)
    const access = fragment.get('access')
    const refresh = fragment.get('refresh')
    if (!access || !refresh) return

    try {
      localStorage.setItem('auth_token', access)
      localStorage.setItem('refresh_token', refresh)
      window.dispatchEvent(new Event('vimex-auth-changed'))
      queryClient.invalidateQueries({ queryKey: ['current-user'] })
      queryClient.invalidateQueries({ queryKey: ['spreadsheets'] })
      window.history.replaceState({}, '', window.location.pathname + window.location.search)
    } catch {
      // localStorage no disponible (incógnito o almacenamiento desactivado)
    }

    setIsCallback(true)
    window.location.replace('/')
  }, [queryClient])

  const errorMessage = useMemo(() => {
    if (!error) return null
    return decodeURIComponent(error)
  }, [error])

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="grid min-h-screen lg:grid-cols-[1.15fr_0.85fr]">
        <section className="relative overflow-hidden border-b border-slate-800 bg-[radial-gradient(circle_at_top_left,_rgba(14,165,233,0.18),_transparent_32%),radial-gradient(circle_at_80%_20%,_rgba(59,130,246,0.14),_transparent_28%),linear-gradient(180deg,_#020617,_#0f172a)] px-6 py-10 sm:px-10 lg:border-b-0 lg:border-r">
          <div className="absolute inset-0 opacity-30" aria-hidden="true">
            <div className="absolute left-10 top-16 h-40 w-40 rounded-full bg-primary-500/20 blur-3xl" />
            <div className="absolute bottom-0 right-0 h-64 w-64 rounded-full bg-cyan-400/10 blur-3xl" />
          </div>

          <div className="relative mx-auto flex h-full max-w-2xl flex-col justify-between">
            <div>
              <div className="inline-flex items-center gap-3 rounded-full border border-slate-800 bg-slate-900/80 px-4 py-2 text-sm text-slate-300 shadow-sm-dark backdrop-blur">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-500/15 font-display text-lg font-bold text-primary-300">
                  V
                </span>
                Vimex
              </div>

              <div className="mt-12 max-w-xl space-y-6">
                <p className="font-mono text-xs uppercase tracking-[0.35em] text-primary-300">
                  Acceso Seguro
                </p>
                <h1 className="font-display text-4xl font-bold leading-tight text-slate-50 sm:text-5xl">
                  Conciliacion contable sobre Google Sheets, sin salir de Vimex.
                </h1>
                <p className="max-w-lg text-base leading-7 text-slate-300 sm:text-lg">
                  Inicia sesion con tu cuenta de Google Workspace autorizada para consultar
                  ingresos, egresos y coincidencias por propiedad dentro de tus hojas reales.
                </p>
              </div>
            </div>

            <div className="mt-12 grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 backdrop-blur">
                <ShieldCheck className="mb-3 h-5 w-5 text-primary-300" />
                <p className="text-sm font-semibold text-slate-100">Solo lectura</p>
                <p className="mt-2 text-sm text-slate-400">Drive y Sheets se consultan sin modificar archivos.</p>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 backdrop-blur">
                <LockKeyhole className="mb-3 h-5 w-5 text-primary-300" />
                <p className="text-sm font-semibold text-slate-100">Acceso controlado</p>
                <p className="mt-2 text-sm text-slate-400">Solo entran usuarios preaprobados dentro de Vimex.</p>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 backdrop-blur">
                <ArrowRight className="mb-3 h-5 w-5 text-primary-300" />
                <p className="text-sm font-semibold text-slate-100">Flujo simple</p>
                <p className="mt-2 text-sm text-slate-400">Google autentica y Django entrega la sesion al frontend.</p>
              </div>
            </div>
          </div>
        </section>

        <section className="flex items-center justify-center px-6 py-10 sm:px-10">
          <div className="w-full max-w-md">
            <div className="rounded-3xl border border-slate-800 bg-slate-900 p-8 shadow-sm-dark sm:p-10">
              <div className="space-y-3">
                <p className="font-mono text-xs uppercase tracking-[0.3em] text-slate-400">
                  Iniciar Sesion
                </p>
                <h2 className="font-display text-3xl font-bold text-slate-50">
                  Accede con Google Workspace
                </h2>
                <p className="text-sm leading-6 text-slate-400">
                  Usa tu cuenta corporativa autorizada para entrar al buscador de propiedades.
                </p>
              </div>

              {isCallback && (
                <div className="mt-6 rounded-2xl border border-primary-500/30 bg-primary-500/10 p-4 text-sm text-primary-100 text-center">
                  <p className="font-semibold">Entrando al panel…</p>
                </div>
              )}

              {errorMessage && (
                <div className="mt-6 rounded-2xl border border-danger-500/30 bg-danger-500/10 p-4 text-sm text-danger-100">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="mt-0.5 h-5 w-5 flex-shrink-0 text-danger-300" />
                    <div>
                      <p className="font-semibold">No fue posible iniciar sesion</p>
                      <p className="mt-1 text-danger-200/90">{errorMessage}</p>
                    </div>
                  </div>
                </div>
              )}

              <div className="mt-8 space-y-4">
                <a
                  href={googleAuthApi.getBrowserLoginUrl()}
                  className="group flex w-full items-center justify-between rounded-2xl border border-slate-700 bg-slate-800 px-5 py-4 text-left transition-all duration-250 hover:border-primary-400 hover:bg-slate-800/80 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white shadow-sm">
                      <svg className="h-6 w-6" viewBox="0 0 24 24" aria-hidden="true">
                        <path fill="#4285F4" d="M21.35 11.1h-9.18v2.98h5.27c-.23 1.47-1.74 4.32-5.27 4.32-3.17 0-5.75-2.62-5.75-5.85s2.58-5.85 5.75-5.85c1.8 0 3.01.77 3.7 1.43l2.52-2.43C16.74 4.14 14.69 3 12.17 3 7.2 3 3.17 7.03 3.17 12s4.03 9 9 9c5.2 0 8.65-3.65 8.65-8.8 0-.59-.06-1.04-.15-1.1Z" />
                      </svg>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-50">Continuar con Google</p>
                      <p className="text-sm text-slate-400">Autenticacion segura con tu cuenta autorizada</p>
                    </div>
                  </div>
                  <ArrowRight className="h-5 w-5 text-slate-500 transition-transform duration-250 group-hover:translate-x-1 group-hover:text-primary-300" />
                </a>

                <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4 text-sm text-slate-400">
                  Si Google te deja entrar pero Vimex te rechaza, tu correo todavia no esta dado de alta en el sistema.
                </div>
              </div>

              <p className="mt-8 text-center text-xs uppercase tracking-[0.25em] text-slate-500">
                Sistema de conciliacion de ingresos y egresos
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-slate-950">
          <div className="text-white">Cargando...</div>
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  )
}
