import type { Metadata } from 'next'
import { IBM_Plex_Sans, IBM_Plex_Sans_Devanagari } from 'next/font/google'
import { ThemeProvider } from '@/components/theme-provider'
import { Toaster } from '@/components/ui/sonner'
import { ErrorProvider } from '@/contexts/ErrorContext'
import { NavigationProgressBar } from '@/components/NavigationProgressBar'
import '@/styles/globals.css'
import '@tabler/icons-webfont/dist/tabler-icons.min.css'
import '@/lib/globalErrorHandler'
import { ReactQueryProvider } from './ReactQueryProvider'

const plex = IBM_Plex_Sans({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '500', '600'],
  variable: '--font-plex',
  display: 'swap',
})

// Fallback for Hindi text; downloaded only when a page actually contains it.
const plexDevanagari = IBM_Plex_Sans_Devanagari({
  subsets: ['devanagari'],
  weight: ['400', '500', '600'],
  variable: '--font-plex-devanagari',
  display: 'swap',
  preload: false,
})

export const metadata: Metadata = {
  title: { default: 'LeadBajaar', template: '%s | LeadBajaar' },
  description: 'Marketing, automation and leads for businesses and agencies.',
  icons: { icon: '/logo-sm.png', apple: '/logo-sm.png' },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${plex.variable} ${plexDevanagari.variable}`} suppressHydrationWarning>
      <body className="font-sans antialiased">
        <ThemeProvider>
          <ReactQueryProvider>
            <ErrorProvider>
              <NavigationProgressBar />
              {children}
              <Toaster position="top-right" richColors closeButton />
            </ErrorProvider>
          </ReactQueryProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
