'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Menu, X } from 'lucide-react'

export default function Navbar() {
  const [open, setOpen] = useState(false)

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-warm-cream/90 backdrop-blur-md border-b border-warm-stone/50">
      <nav className="max-w-5xl mx-auto px-4 sm:px-6 flex items-center justify-between h-14">
        <Link href="/" className="flex flex-col leading-none group">
          <span className="font-telugu text-base text-ink group-hover:text-brand transition-colors">
            చిన్న విరామం
          </span>
          <span className="font-sans text-[10px] tracking-[2px] text-ink-muted uppercase">
            Chinna Viramam
          </span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden sm:flex items-center gap-6">
          <NavLink href="/#events">Events</NavLink>
          <NavLink href="/faq">FAQ</NavLink>
          <a
            href="https://www.instagram.com/chinna_viramam"
            target="_blank"
            rel="noopener noreferrer"
            className="font-sans text-sm text-ink-muted hover:text-brand transition-colors"
          >
            Instagram ↗
          </a>
        </div>

        {/* Mobile menu toggle */}
        <button
          className="sm:hidden text-ink-muted hover:text-ink transition-colors"
          onClick={() => setOpen((o) => !o)}
          aria-label="Toggle menu"
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </nav>

      {/* Mobile drawer */}
      {open && (
        <div className="sm:hidden bg-warm-cream border-b border-warm-stone px-6 pb-4 animate-fade-in">
          <div className="flex flex-col gap-4 pt-2">
            <NavLink href="/#events" onClick={() => setOpen(false)}>Events</NavLink>
            <NavLink href="/faq" onClick={() => setOpen(false)}>FAQ</NavLink>
            <a
              href="https://www.instagram.com/chinna_viramam"
              target="_blank"
              rel="noopener noreferrer"
              className="font-sans text-sm text-ink-muted"
            >
              Instagram ↗
            </a>
          </div>
        </div>
      )}
    </header>
  )
}

function NavLink({
  href,
  children,
  onClick,
}: {
  href: string
  children: React.ReactNode
  onClick?: () => void
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className="font-sans text-sm text-ink-muted hover:text-ink transition-colors"
    >
      {children}
    </Link>
  )
}
