import type { Metadata } from 'next'
import { Inter, Playfair_Display, Noto_Serif_Telugu } from 'next/font/google'
import './globals.css'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
  display: 'swap',
})

const notoTelugu = Noto_Serif_Telugu({
  subsets: ['telugu'],
  variable: '--font-noto-telugu',
  display: 'swap',
  weight: ['400', '600', '700'],
})

export const metadata: Metadata = {
  title: {
    default: 'Chinna Viramam — Pause. Feel. Connect.',
    template: '%s | Chinna Viramam',
  },
  description:
    'Intimate live jam sessions at your favourite cafes. Small crowds, real music, genuine connections.',
  keywords: ['live music', 'jam session', 'indie music', 'events', 'concerts', 'cafe music'],
  openGraph: {
    type: 'website',
    siteName: 'Chinna Viramam',
    title: 'Chinna Viramam — Pause. Feel. Connect.',
    description:
      'Intimate live jam sessions at your favourite cafes. Small crowds, real music, genuine connections.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Chinna Viramam',
    description: 'Intimate live jam sessions. Pause. Feel. Connect.',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable} ${notoTelugu.variable}`}>
      <body className="antialiased">
        {children}
      </body>
    </html>
  )
}
