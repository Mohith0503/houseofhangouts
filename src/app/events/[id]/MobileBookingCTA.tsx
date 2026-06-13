'use client'

import { formatCurrency } from '@/lib/utils'

interface Props {
  price: number
  canBook: boolean
  spotsLeft: number
}

export default function MobileBookingCTA({ price, canBook, spotsLeft }: Props) {
  if (!canBook) return null

  return (
    <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-warm-cream/95 backdrop-blur-md border-t border-warm-stone px-4 py-3 flex items-center justify-between gap-4 shadow-[0_-4px_16px_rgba(0,0,0,0.06)]">
      <div>
        <p className="font-serif text-lg text-ink leading-none">
          {price === 0 ? 'Free' : formatCurrency(price)}
        </p>
        <p className="font-sans text-xs text-ink-muted mt-0.5">
          per ticket · {spotsLeft} left
        </p>
      </div>
      <a
        href="#booking"
        className="btn-primary whitespace-nowrap shrink-0"
      >
        Book Now
      </a>
    </div>
  )
}
