import { format, parseISO } from 'date-fns'
import type { EventStatus, BookingStatus } from '@/types'

export function formatEventDate(date: string): string {
  return format(parseISO(date), 'EEEE, MMMM d, yyyy')
}

export function formatEventTime(time: string): string {
  const [h, m] = time.split(':').map(Number)
  const d = new Date()
  d.setHours(h, m)
  return format(d, 'h:mm a')
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
  }).format(amount)
}

export function spotsLeft(capacity: number, sold: number): number {
  return Math.max(0, capacity - sold)
}

export function statusLabel(status: EventStatus): string {
  const map: Record<EventStatus, string> = {
    upcoming: 'Upcoming',
    sold_out: 'Sold Out',
    past: 'Past',
    cancelled: 'Cancelled',
  }
  return map[status]
}

export function bookingStatusLabel(status: BookingStatus): string {
  const map: Record<BookingStatus, string> = {
    pending_verification: 'Pending',
    confirmed: 'Confirmed',
    rejected: 'Rejected',
  }
  return map[status]
}

export function getYouTubeEmbedUrl(url: string): string | null {
  const patterns = [
    /youtube\.com\/watch\?v=([^&]+)/,
    /youtu\.be\/([^?]+)/,
    /youtube\.com\/embed\/([^?]+)/,
  ]
  for (const p of patterns) {
    const m = url.match(p)
    if (m) return `https://www.youtube.com/embed/${m[1]}`
  }
  return null
}

export function getInstagramEmbedUrl(url: string): string | null {
  // Instagram reels: https://www.instagram.com/reel/CODE/
  const m = url.match(/instagram\.com\/(?:reel|p)\/([^/?]+)/)
  if (m) return `https://www.instagram.com/p/${m[1]}/embed`
  return null
}

export function getEmbedUrl(url: string | null): string | null {
  if (!url) return null
  return getYouTubeEmbedUrl(url) ?? getInstagramEmbedUrl(url) ?? null
}

export function cn(...classes: (string | undefined | false | null)[]): string {
  return classes.filter(Boolean).join(' ')
}
