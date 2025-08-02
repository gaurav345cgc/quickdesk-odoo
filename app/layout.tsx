import type { Metadata } from 'next'
import { GeistSans } from 'geist/font/sans'
import './globals.css'
import AuthProvider from '@/components/auth-provider'
import LenisProvider from '@/components/lenis-provider'

export const metadata: Metadata = {
  title: 'QuickDesk - Support Ticket System',
  description: 'Modern support ticket management system',
  generator: 'v0.dev',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <head>
        <style>{`
html {
  font-family: ${GeistSans.style.fontFamily};
  --font-sans: ${GeistSans.variable};
}
        `}</style>
      </head>
      <body className="bg-slate-950">
        <LenisProvider>
          <AuthProvider>
            {children}
          </AuthProvider>
        </LenisProvider>
      </body>
    </html>
  )
}
