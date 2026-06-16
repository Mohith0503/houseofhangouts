'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Menu, X } from 'lucide-react'

export default function Navbar() {
  const [open, setOpen] = useState(false)

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white/85 backdrop-blur-md border-b border-warm-stone/50">
      <nav className="max-w-5xl mx-auto px-4 sm:px-6 flex items-center justify-between h-16">
        <Link href="/" className="flex flex-col leading-none group">
          <span className="font-display text-2xl text-ink leading-none group-hover:opacity-75 transition-opacity">
            House of Hangouts
          </span>
          <span className="font-sans text-[8px] tracking-[4px] text-ink-muted uppercase mt-0.5">
            Your Place. Your Vibe.
          </span>
        </Link>

        <div className="hidden sm:flex items-center gap-8">
          <NavLink href="/#events">Events</NavLink>
          <NavLink href="/faq">FAQ</NavLink>
          <a
            href="https://www.instagram.com/houseofhangouts"
            target="_blank"
            rel="noopener noreferrer"
            className="font-sans text-[11px] uppercase tracking-[2px] text-ink-muted hover:text-ink transition-colors"
          >
            Instagram ↗
          </a>
        </div>

        <button
          className="sm:hidden text-ink-muted hover:text-ink transition-colors"
          onClick={() => setOpen((o) => !o)}
          aria-label="Toggle menu"
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </nav>

      {open && (
        <div className="sm:hidden bg-white border-b border-warm-stone px-6 pb-6 pt-4 animate-fade-in">
          <div className="flex flex-col gap-5">
            <NavLink href="/#events" onClick={() => setOpen(false)}>Events</NavLink>
            <NavLink href="/faq" onClick={() => setOpen(false)}>FAQ</NavLink>
            <a
              href="https://www.instagram.com/houseofhangouts"
              target="_blank"
              rel="noopener noreferrer"
              className="font-sans text-[11px] uppercase tracking-[2px] text-ink-muted"
            >
              Instagram ↗
            </a>
          </div>
        </div>
      )}
    </header>
  )
}

function NavLink({ href, children, onClick }: { href: string; children: React.ReactNode; onClick?: () => void }) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className="font-sans text-[11px] uppercase tracking-[2px] text-ink-muted hover:text-ink transition-colors"
    >
      {children}
    </Link>
  )
}
