import type { Metadata, Viewport } from 'next'
import Script from 'next/script'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { AuthBootstrap } from '@/components/AuthBootstrap'
import { ConditionalLayout } from '@/components/ConditionalLayout'
import '@/styles/globals.css'
import { queryClient } from '@/lib/queryClient'

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
}

export const metadata: Metadata = {
  title: 'Vimex - Buscador de Propiedades',
  description: 'Busca información de propiedades en Google Sheets de forma rápida y eficiente',
  robots: 'noindex, nofollow',
  icons: {
    icon: '/favicon.ico',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="es" suppressHydrationWarning>
      <head>
        <Script
          id="vimex-auth-prehydrate"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              (function () {
                try {
                  var hash = window.location.hash ? window.location.hash.replace(/^#/, '') : '';
                  if (!hash) return;
                  var params = new URLSearchParams(hash);
                  var access = params.get('access');
                  var refresh = params.get('refresh');
                  if (!access || !refresh) return;
                  localStorage.setItem('auth_token', access);
                  localStorage.setItem('refresh_token', refresh);
                  sessionStorage.setItem('vimex-post-auth-redirect', '1');
                  window.history.replaceState({}, '', window.location.pathname + window.location.search);
                  if (window.location.pathname === '/login') {
                    window.location.replace('/');
                  }
                } catch (_error) {}
              })();
            `,
          }}
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:ital,wght@0,100;0,200;0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,100;1,200;1,300;1,400;1,500;1,600;1,700;1,800;1,900&family=Bricolage+Grotesque:opsz,wght@12..96,200..800&family=IBM+Plex+Mono:ital,wght@0,100;0,200;0,300;0,400;0,500;0,600;0,700;1,100;1,200;1,300;1,400;1,500;1,600;1,700&family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&family=Sora:wght@100..800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased bg-slate-950 text-slate-100" suppressHydrationWarning>
        <QueryClientProvider client={queryClient}>
          <AuthBootstrap />
          <ConditionalLayout>
            {children}
          </ConditionalLayout>
          <ReactQueryDevtools initialIsOpen={false} />
        </QueryClientProvider>
      </body>
    </html>
  )
}
