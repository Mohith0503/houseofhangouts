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
                      <div className="mt-4">
                        <a
                          href={`https://wa.me/?text=I%20would%20like%20to%20join%20the%20waitlist%20or%20make%20a%20special%20request%20for%20the%20event%3A%20${encodeURIComponent(e.title)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-white transition-colors duration-150 py-2 px-4 rounded-lg hover:bg-white/5"
                        >
                          <svg className="w-4 h-4 shrink-0" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.514 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.73-1.458L0 24zm6.59-4.846c1.6.95 3.188 1.449 4.825 1.451 5.436 0 9.86-4.42 9.863-9.864.001-2.637-1.03-5.116-2.905-6.993-1.876-1.879-4.36-2.913-6.992-2.914-5.443 0-9.869 4.42-9.873 9.866-.001 1.769.462 3.5 1.341 5.022l-.993 3.626 3.734-.979zm11.367-7.854c-.287-.143-1.696-.838-1.959-.933-.262-.095-.453-.143-.644.143-.191.287-.738.933-.905 1.121-.167.188-.334.212-.621.07-2.9-.145-4.83-1.086-6.657-4.223-.188-.323-.018-.497.143-.657.144-.143.32-.374.478-.56.16-.188.213-.314.318-.523.105-.21.053-.393-.026-.535-.079-.143-.644-1.55-.882-2.122-.232-.556-.467-.482-.644-.491-.166-.008-.358-.01-.55-.01s-.504.071-.768.358c-.264.287-1.007.983-1.007 2.396 0 1.413 1.03 2.776 1.17 2.966.14.19 2.025 3.093 4.908 4.336.685.296 1.22.472 1.638.605.689.218 1.316.188 1.811.114.553-.083 1.696-.693 1.935-1.361.24-.668.24-1.24.167-1.361-.073-.12-.262-.191-.55-.334z" />
                          </svg>
                          Join Waitlist / Special Request
                        </a>
                      </div>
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
