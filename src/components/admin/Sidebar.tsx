'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useState } from 'react'
import {
  LayoutDashboard,
  CalendarDays,
  Ticket,
  QrCode,
  Settings,
  LogOut,
  Menu,
  X,
  Tag,
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { cn } from '@/lib/utils'

const nav = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/events', label: 'Events', icon: CalendarDays },
  { href: '/admin/categories', label: 'Categories', icon: Tag },
  { href: '/admin/bookings', label: 'Bookings', icon: Ticket },
  { href: '/admin/checkin', label: 'Check-In', icon: QrCode },
  { href: '/admin/settings', label: 'Settings', icon: Settings },
]

export default function AdminSidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const [mobileOpen, setMobileOpen] = useState(false)

  async function handleLogout() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/admin/login')
    router.refresh()
  }

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="px-4 py-5 border-b border-warm-stone">
        <p className="font-display text-lg text-ink leading-none mb-0.5">House of Hangouts</p>
        <p className="font-sans text-xs text-ink-muted tracking-widest uppercase">Admin</p>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-2 py-4 space-y-0.5 overflow-y-auto">
        {nav.map(({ href, label, icon: Icon }) => {
          const active = href === '/admin' ? pathname === '/admin' : pathname.startsWith(href)
          return (
            <Link
              key={href}
              href={href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-xl font-sans text-sm transition-colors',
                active
                  ? 'bg-white text-black'
                  : 'text-ink-muted hover:bg-warm-sand hover:text-ink'
              )}
            >
              <Icon size={17} />
              {label}
            </Link>
          )
        })}
      </nav>

      {/* Logout */}
      <div className="px-2 py-4 border-t border-warm-stone">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2.5 w-full rounded-xl font-sans text-sm text-ink-muted hover:bg-red-950 hover:text-red-400 transition-colors"
        >
          <LogOut size={17} />
          Sign Out
        </button>
      </div>
    </div>
  )

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex flex-col w-60 fixed left-0 top-0 bottom-0 bg-warm-cream border-r border-warm-stone z-30">
        <SidebarContent />
      </aside>

      {/* Mobile top bar */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-30 bg-warm-cream border-b border-warm-stone px-4 h-14 flex items-center justify-between">
        <div>
          <p className="font-display text-base text-ink">House of Hangouts</p>
          <p className="font-sans text-[9px] text-ink-muted uppercase tracking-widest">Admin</p>
        </div>
        <button
          onClick={() => setMobileOpen((o) => !o)}
          className="text-ink-muted hover:text-ink"
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-20 pt-14">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-60 h-full bg-warm-cream border-r border-warm-stone">
            <SidebarContent />
          </aside>
        </div>
      )}
    </>
  )
}
