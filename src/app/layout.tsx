import type { Metadata } from 'next'
import { Inter, Playfair_Display } from 'next/font/google'
import localFont from 'next/font/local'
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

const feelingPassionate = localFont({
  src: '../../public/fonts/Feeling Passionate Personal Use Only.ttf',
  variable: '--font-dancing',
  display: 'swap',
})

const hangyaboly = localFont({
  src: '../../public/fonts/Hangyaboly.ttf',
  variable: '--font-hangyaboly',
  display: 'swap',
})

const angellaWhite = localFont({
  src: '../../public/fonts/Angella White Personal Use Only.ttf',
  variable: '--font-angella',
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
    <html lang="en" className={`${inter.variable} ${playfair.variable} ${feelingPassionate.variable} ${hangyaboly.variable} ${angellaWhite.variable}`}>
      <body className="antialiased">
        {children}
      </body>
    </html>
  )
}
