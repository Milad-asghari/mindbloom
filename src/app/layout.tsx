import type { Metadata, Viewport } from 'next'
import { Nunito } from 'next/font/google'
import './globals.css'
import { ThemeProvider } from '@/components/theme-provider'
import { Toaster } from '@/components/ui/sonner'

const nunito = Nunito({
  variable: '--font-nunito',
  subsets: ['latin'],
})

export const metadata: Metadata = {
  title: 'MindBloom — Your calm companion',
  description:
    'A gentle web app that helps you overcome anxiety, lift low mood, and find your confident voice — with a face-to-face AI companion, calm tools, podcasts, and a special zone for kids.',
  keywords: [
    'anxiety relief',
    'mental wellness',
    'public speaking confidence',
    'kids feelings coach',
    'AI companion',
    'meditation podcast',
  ],
}

export const viewport: Viewport = {
  themeColor: '#5ea39b',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${nunito.variable} antialiased bg-background text-foreground`}>
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
          {children}
          <Toaster position="top-center" richColors closeButton />
        </ThemeProvider>
      </body>
    </html>
  )
}
