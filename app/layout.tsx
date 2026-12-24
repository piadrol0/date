import type { Metadata, Viewport } from 'next'
import { Lalezar, Vazirmatn } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import './globals.css'
import { Backdrop } from '@/components/Backdrop'
import ClickSpark from '@/components/ClickSpark'

const vazirmatn = Vazirmatn({
  subsets: ['arabic', 'latin'],
  variable: '--font-vazirmatn',
})

// Lalezar is drawn from 1960s–70s Iranian film-poster lettering
const lalezar = Lalezar({
  weight: '400',
  subsets: ['arabic', 'latin'],
  variable: '--font-lalezar',
})

export const metadata: Metadata = {
  title: 'دعوت‌نامه',
  description: 'A romantic date invitation',
  icons: {
    icon: '/heart.svg',
    apple: '/apple-icon.png',
  },
}

export const viewport: Viewport = {
  themeColor: '#640b25',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="fa" dir="rtl" className={`${vazirmatn.variable} ${lalezar.variable}`}>
      <body className="font-sans antialiased">
        <Backdrop />
        <ClickSpark
          sparkColor={['#ff8fa3', '#c8da92', '#ffffff']}
          shape="star"
          sparkSize={14}
          sparkRadius={48}
          sparkCount={10}
          duration={600}
        >
          {children}
        </ClickSpark>
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
