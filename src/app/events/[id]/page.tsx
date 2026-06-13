import { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Calendar, MapPin, Users, ArrowLeft } from 'lucide-react'
import Navbar from '@/components/public/Navbar'
import Footer from '@/components/public/Footer'
import { EventStatusBadge } from '@/components/ui/Badge'
import BookingForm from './BookingForm'
import MobileBookingCTA from './MobileBookingCTA'
import { createClient } from '@/lib/supabase/server'
import { formatEventDate, formatEventTime, formatCurrency, spotsLeft, getEmbedUrl } from '@/lib/utils'
import type { Event, AdminSettings } from '@/types'

interface Props {
  params: { id: string }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const supabase = createClient()
  const { data: event } = await supabase
    .from('events')
    .select('title, description, poster_image_url')
    .eq('id', params.id)
    .single()

  if (!event) return { title: 'Event not found' }

  return {
    title: event.title,
    description: event.description ?? `Book your tickets for ${event.title} by Chinna Viramam`,
    openGraph: {
      title: `${event.title} | Chinna Viramam`,
      description: event.description ?? '',
      images: event.poster_image_url ? [{ url: event.poster_image_url }] : [],
    },
  }
}

export const revalidate = 60

export default async function EventPage({ params }: Props) {
  const supabase = createClient()

  const [{ data: event, error }, { data: settings }] = await Promise.all([
    supabase.from('events').select('*').eq('id', params.id).single(),
    supabase.from('admin_settings').select('*').single(),
  ])

  if (error || !event) notFound()

  const e = event as Event
  const remaining = spotsLeft(e.capacity, e.tickets_sold)
  const canBook = e.status === 'upcoming' && remaining > 0
  const embedUrl = getEmbedUrl(e.video_embed_url)

  return (
    <>
      <Navbar />

      <MobileBookingCTA price={e.price} canBook={canBook} spotsLeft={remaining} />

      <main className="pt-14 pb-32 lg:pb-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          {/* Back link */}
          <Link
            href="/#events"
            className="inline-flex items-center gap-1.5 font-sans text-sm text-ink-muted hover:text-ink transition-colors mt-8 mb-6"
          >
            <ArrowLeft size={15} /> All Events
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 lg:gap-12">
            {/* Left: Event info */}
            <div className="lg:col-span-3">
              {/* Poster */}
              {e.poster_image_url && (
                <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-warm-sand mb-6 shadow-sm">
                  <Image
                    src={e.poster_image_url}
                    alt={e.title}
                    fill
                    className="object-cover"
                    priority
                    sizes="(max-width: 1024px) 100vw, 60vw"
                  />
                </div>
              )}

              {/* Title & status */}
              <div className="flex items-start gap-3 mb-4">
                <h1 className="font-serif text-3xl sm:text-4xl text-ink leading-tight flex-1">
                  {e.title}
                </h1>
                <EventStatusBadge status={e.status} />
              </div>

              {/* Meta */}
              <div className="space-y-2 mb-6">
                <div className="flex items-center gap-2.5 text-ink-muted">
                  <Calendar size={16} className="text-brand shrink-0" />
                  <span className="font-sans text-sm">
                    {formatEventDate(e.date)} at {formatEventTime(e.time)}
                  </span>
                </div>
                <div className="flex items-center gap-2.5 text-ink-muted">
                  <MapPin size={16} className="text-brand shrink-0" />
                  <span className="font-sans text-sm">{e.venue}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Users
                    size={16}
                    className={
                      remaining === 0
                        ? 'text-red-400 shrink-0'
                        : remaining <= 20
                        ? 'text-amber-500 shrink-0'
                        : 'text-brand shrink-0'
                    }
                  />
                  <span
                    className={`font-sans text-sm font-medium ${
                      remaining === 0
                        ? 'text-red-500'
                        : remaining <= 20
                        ? 'text-amber-600'
                        : 'text-ink-muted'
                    }`}
                  >
                    {remaining === 0
                      ? 'Sold out'
                      : `${remaining} of ${e.capacity} spots remaining`}
                  </span>
                </div>
              </div>

              {/* Price */}
              <div className="inline-flex items-baseline gap-1.5 bg-brand-50 border border-brand-200 rounded-xl px-4 py-2 mb-6">
                <span className="font-sans text-xs text-ink-muted">Price per ticket</span>
                <span className="font-serif text-2xl text-brand font-semibold">
                  {e.price === 0 ? 'Free' : formatCurrency(e.price)}
                </span>
              </div>

              {/* Description */}
              {e.description && (
                <div className="prose prose-sm max-w-none mb-6">
                  <p className="font-sans text-base text-ink-muted leading-relaxed whitespace-pre-line">
                    {e.description}
                  </p>
                </div>
              )}

              {/* Video embed */}
              {embedUrl && (
                <div className="mt-6">
                  <p className="section-label mb-3">Session Preview</p>
                  <div className="relative aspect-video rounded-2xl overflow-hidden bg-ink shadow-sm">
                    <iframe
                      src={embedUrl}
                      className="absolute inset-0 w-full h-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      title={`${e.title} preview`}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Right: Booking form */}
            <div id="booking" className="lg:col-span-2">
              <div className="sticky top-20">
                <div className="card p-6">
                  {canBook ? (
                    <>
                      <h2 className="font-serif text-xl text-ink mb-1">Reserve your spot</h2>
                      <p className="font-sans text-xs text-ink-muted mb-6">
                        Max 200 people · Intimate jam session
                      </p>
                      <BookingForm
                        event={e}
                        settings={settings as AdminSettings | null}
                        spotsLeft={remaining}
                      />
                    </>
                  ) : e.status === 'sold_out' ? (
                    <div className="text-center py-6">
                      <p className="font-serif text-lg text-ink mb-2">Sold Out</p>
                      <p className="font-sans text-sm text-ink-muted mb-4">
                        This session is fully booked. Follow us on Instagram to hear about the next one!
                      </p>
                      <a
                        href="https://www.instagram.com/chinna_viramam"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-outline"
                      >
                        Follow @chinna_viramam
                      </a>
                    </div>
                  ) : (
                    <div className="text-center py-6">
                      <p className="font-serif text-lg text-ink mb-2">
                        {e.status === 'past' ? 'This session has passed' : 'Not available'}
                      </p>
                      <p className="font-sans text-sm text-ink-muted mb-4">
                        Check our upcoming sessions below.
                      </p>
                      <Link href="/#events" className="btn-outline">
                        See Upcoming Events
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer settings={settings as AdminSettings | null} />
    </>
  )
}
