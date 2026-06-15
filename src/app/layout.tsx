import type { Metadata } from 'next'
import { Inter, Playfair_Display, Dancing_Script } from 'next/font/google'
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

const dancingScript = Dancing_Script({
  subsets: ['latin'],
  variable: '--font-dancing',
  display: 'swap',
})

export const metadata: Metadata = {
  title: {
    default: 'House of Hangouts — Your Place. Your Vibe.',
    template: '%s | House of Hangouts',
  },
  description:
    'Curated experiences for every occasion — jam sessions, celebrations, and gatherings worth remembering.',
  keywords: ['events', 'hangouts', 'jam session', 'birthday party', 'private events', 'gatherings', 'Hyderabad'],
  openGraph: {
    type: 'website',
    siteName: 'House of Hangouts',
    title: 'House of Hangouts — Your Place. Your Vibe.',
    description:
      'Curated experiences for every occasion — jam sessions, celebrations, and gatherings worth remembering.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'House of Hangouts',
    description: 'Your Place. Your Vibe.',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable} ${dancingScript.variable}`}>
      <body className="antialiased">
        {children}
      </body>
    </html>
  )
}
