import { Suspense } from 'react'
import { Metadata } from 'next'
import Link from 'next/link'
import { CheckCircle2, Clock, Mail } from 'lucide-react'
import Navbar from '@/components/public/Navbar'
import Footer from '@/components/public/Footer'
import { BookingStatusBadge } from '@/components/ui/Badge'
import { createClient } from '@/lib/supabase/server'
import { formatEventDate, formatEventTime, formatCurrency } from '@/lib/utils'
import type { Booking, Event, AdminSettings } from '@/types'

export const metadata: Metadata = {
  title: 'Booking Confirmation',
  robots: 'noindex',
}

async function BookingStatus({ id }: { id: string }) {
  const supabase = createClient()

  const [{ data: booking }, { data: settings }] = await Promise.all([
    supabase
      .from('bookings')
      .select('*, events(*)')
      .eq('id', id)
      .single(),
    supabase.from('admin_settings').select('*').single(),
  ])

  if (!booking) {
    return (
      <div className="text-center py-20">
        <p className="font-serif text-2xl text-ink mb-2">Booking not found</p>
        <p className="font-sans text-sm text-ink-muted mb-6">
          The booking ID may be incorrect. Please check the link in your email.
        </p>
        <Link href="/" className="btn-outline">
          Go Home
        </Link>
      </div>
    )
  }

  const b = booking as Booking & { events: Event }
  const event = b.events

  return (
    <div className="max-w-lg mx-auto">
      {/* Status header */}
      <div className="card p-5 sm:p-8 mb-6 text-center">
        {b.status === 'confirmed' ? (
          <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-8 h-8 text-green-600" />
          </div>
        ) : b.status === 'rejected' ? (
          <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-2xl">✗</span>
          </div>
        ) : (
          <div className="w-16 h-16 bg-amber-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <Clock className="w-8 h-8 text-amber-500" />
          </div>
        )}

        <div className="mb-2">
          <BookingStatusBadge status={b.status} />
        </div>

        <h1 className="font-serif text-2xl text-ink mt-3 mb-2">
          {b.status === 'confirmed'
            ? 'You\'re in!'
            : b.status === 'rejected'
            ? 'Booking not confirmed'
            : 'Booking received'}
        </h1>

        <p className="font-sans text-sm text-ink-muted leading-relaxed">
          {b.status === 'pending_verification'
            ? 'We\'ve received your booking and are verifying your payment. Your ticket will be emailed once confirmed — usually within a few hours.'
            : b.status === 'confirmed'
            ? 'Your ticket has been sent to your email. Show the QR code at the venue entrance.'
            : b.rejection_reason
            ? `Your booking was not confirmed. Reason: ${b.rejection_reason}`
            : 'Your booking was not confirmed. Please contact us on Instagram for assistance.'}
        </p>
      </div>

      {/* Event details */}
      <div className="card p-4 sm:p-6 mb-6">
        <p className="section-label mb-4">Booking Details</p>
        <div className="space-y-2">
          {[
            { label: 'Event', value: event?.title },
            { label: 'Date', value: event ? formatEventDate(event.date) : '-' },
            { label: 'Time', value: event ? formatEventTime(event.time) : '-' },
            { label: 'Venue', value: event?.venue },
            { label: 'Name', value: b.customer_name },
            { label: 'Email', value: b.email },
            { label: 'Tickets', value: `${b.num_tickets} ticket${b.num_tickets > 1 ? 's' : ''}` },
            { label: 'Amount', value: formatCurrency(b.amount) },
            { label: 'Booking ID', value: b.id.slice(0, 8).toUpperCase(), mono: true },
            b.utr_reference ? { label: 'UTR Ref', value: b.utr_reference, mono: true } : null,
          ]
            .filter(Boolean)
            .map((row) => (
              <div key={row!.label} className="flex items-baseline justify-between gap-4 py-1.5 border-b border-warm-sand last:border-0">
                <span className="font-sans text-xs text-ink-muted shrink-0">{row!.label}</span>
                <span className={`font-sans text-sm text-ink text-right ${row!.mono ? 'font-mono' : ''}`}>
                  {row!.value}
                </span>
              </div>
            ))}
        </div>
      </div>

      {/* What's next */}
      {b.status === 'pending_verification' && (
        <div className="card p-4 sm:p-6 mb-6">
          <p className="section-label mb-4">What happens next</p>
          <ol className="space-y-3">
            {[
              { n: '1', text: 'Our team reviews your payment screenshot and UTR reference.' },
              { n: '2', text: 'Once confirmed, we\'ll email your ticket with a QR code to scan at the door.' },
              { n: '3', text: 'Arrive 15 minutes early and show the QR code at the venue entrance.' },
            ].map((step) => (
              <li key={step.n} className="flex items-start gap-3">
                <span className="w-5 h-5 rounded-full bg-black text-white font-sans text-xs flex items-center justify-center shrink-0 mt-0.5">
                  {step.n}
                </span>
                <p className="font-sans text-sm text-ink-muted leading-relaxed">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      )}

      {/* CTAs */}
      <div className="flex flex-col sm:flex-row gap-3">
        <a
          href="https://www.instagram.com/houseofhangouts"
          target="_blank"
          rel="noopener noreferrer"
          className="btn-outline flex items-center justify-center gap-2 flex-1"
        >
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/>
          </svg>
          Follow us
        </a>
        {(settings as AdminSettings | null)?.whatsapp_community_url && (
          <a
            href={(settings as AdminSettings).whatsapp_community_url!}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary flex items-center justify-center gap-2 flex-1"
          >
            <Mail size={16} />
            Join Community
          </a>
        )}
      </div>
    </div>
  )
}

export default function ConfirmationPage({
  searchParams,
}: {
  searchParams: { id?: string }
}) {
  return (
    <>
      <Navbar />
      <main className="pt-14 pb-20 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="mt-10 mb-8 text-center">
            <p className="font-display text-5xl text-ink leading-none mb-2">House of Hangouts</p>
            <p className="font-hangouts text-[10px] tracking-[6px] text-ink-muted uppercase">Booking Status</p>
          </div>

          {searchParams.id ? (
            <Suspense
              fallback={
                <div className="flex justify-center py-20">
                  <span className="spinner w-8 h-8" />
                </div>
              }
            >
              <BookingStatus id={searchParams.id} />
            </Suspense>
          ) : (
            <div className="text-center py-20">
              <p className="font-serif text-xl text-ink mb-4">No booking ID provided</p>
              <Link href="/" className="btn-outline">Go Home</Link>
            </div>
          )}
        </div>
      </main>
      <Suspense fallback={null}>
        <FooterWrapper />
      </Suspense>
    </>
  )
}

async function FooterWrapper() {
  const supabase = createClient()
  const { data: settings } = await supabase.from('admin_settings').select('*').single()
  return <Footer settings={settings as AdminSettings | null} />
}
