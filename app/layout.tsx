import type { Metadata, Viewport } from 'next'
import { Geist } from 'next/font/google'
import './globals.css'
import { AppProvider } from '@/context/app-context'

const geist = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
})

export const metadata: Metadata = {
  title: 'FitBloom – Your Personal Nutrition Tracker',
  description: 'Track calories, protein, water intake, and build healthy habits with FitBloom.',
  icons: {
    icon: '/favicon.ico',
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#3a8569',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geist.variable} h-full`}>
      <body className="h-full bg-warm-50 text-warm-900 antialiased">
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  )
}
