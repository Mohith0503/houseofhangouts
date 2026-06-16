import { Metadata } from 'next'
import Navbar from '@/components/public/Navbar'
import Footer from '@/components/public/Footer'
import EventsFilter from '@/components/public/EventsFilter'
import { createClient } from '@/lib/supabase/server'
import { getEmbedUrl } from '@/lib/utils'
import type { Event, EventCategory, AdminSettings } from '@/types'

export const metadata: Metadata = {
  title: 'House of Hangouts — Your Place. Your Vibe.',
  description:
    'Curated experiences for every occasion — jam sessions, celebrations, and gatherings worth remembering.',
}

export const revalidate = 60

export default async function HomePage() {
  const supabase = createClient()

  const [{ data: events }, { data: settings }, { data: categories }] = await Promise.all([
    supabase.from('events').select('*, category:event_categories(id, name, created_at)').order('date', { ascending: true }),
    supabase.from('admin_settings').select('*').single(),
    supabase.from('event_categories').select('*').order('created_at', { ascending: true }),
  ])

  const upcomingEvents = (events as Event[] | null)?.filter(
    (e) => e.status === 'upcoming' || e.status === 'sold_out'
  ) ?? []

  const pastEvents = (events as Event[] | null)?.filter(
    (e) => e.status === 'past' && e.video_embed_url
  ) ?? []

  const allCategories = (categories as EventCategory[] | null) ?? []
  const s = settings as AdminSettings | null

  return (
    <>
      <Navbar />

      <main className="pt-16">
        {/* ── Hero ─────────────────────────────────────────────────── */}
        <section className="relative min-h-screen flex flex-col items-center justify-center px-4 text-center overflow-hidden">
          {/* Ghost HOH watermark */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none overflow-hidden">
            <span className="font-sans font-black text-[45vw] text-black/[0.04] leading-none tracking-tighter">
              HOH
            </span>
          </div>

          <div className="relative max-w-3xl mx-auto animate-slide-up py-20 sm:py-0">
            <p className="font-sans text-[9px] sm:text-[10px] text-ink-muted uppercase tracking-[6px] sm:tracking-[8px] mb-8">
              Welcome to
            </p>

            <h1 className="font-display text-8xl sm:text-9xl lg:text-[10rem] text-ink leading-[0.85] mb-5">
              House of
            </h1>

            <div className="flex items-center gap-3 max-w-[200px] mx-auto mb-5">
              <div className="flex-1 h-px bg-warm-pebble" />
              <span className="text-ink-muted text-xs">✦</span>
              <div className="flex-1 h-px bg-warm-pebble" />
            </div>

            <p className="font-hangouts text-sm sm:text-base tracking-[10px] sm:tracking-[14px] text-ink uppercase mb-12">
              Hangouts
            </p>

            <p className="font-sans text-base sm:text-lg text-ink-muted leading-relaxed max-w-md mx-auto mb-12 italic">
              Curated experiences for every occasion — jam sessions,
              celebrations, and gatherings worth remembering.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <a href="#events" className="btn-primary px-10">
                Explore Events
              </a>
              <a
                href={s?.instagram_url ?? 'https://www.instagram.com/houseofhangouts'}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-outline px-10"
              >
                Follow on Instagram
              </a>
            </div>
          </div>

          <div className="absolute bottom-10 left-1/2 -translate-x-1/2 animate-bounce">
            <div className="w-5 h-9 rounded-full border border-warm-stone flex items-start justify-center pt-2">
              <div className="w-1 h-2 bg-ink-muted rounded-full" />
            </div>
          </div>
        </section>

        {/* ── Upcoming Events ───────────────────────────────────────── */}
        <section id="events" className="py-20 sm:py-28 px-4 bg-warm-sand">
          <div className="max-w-5xl mx-auto">
            <div className="mb-12 sm:mb-16">
              <p className="section-label mb-3">What&apos;s happening</p>
              <h2 className="font-serif text-4xl sm:text-5xl text-ink">Upcoming Events</h2>
            </div>
            <EventsFilter events={upcomingEvents} categories={allCategories} />
          </div>
        </section>

        {/* ── Past Highlights ──────────────────────────────────────── */}
        {pastEvents.length > 0 && (
          <section className="py-20 sm:py-28 px-4">
            <div className="max-w-5xl mx-auto">
              <div className="mb-12">
                <p className="section-label mb-3">Relive the moments</p>
                <h2 className="font-serif text-4xl sm:text-5xl text-ink">Past Events</h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {pastEvents.map((event) => {
                  const embedUrl = getEmbedUrl(event.video_embed_url)
                  return (
                    <div key={event.id} className="card overflow-hidden">
                      {embedUrl && (
                        <div className="relative aspect-video bg-black">
                          <iframe
                            src={embedUrl}
                            className="absolute inset-0 w-full h-full"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                            title={event.title}
                          />
                        </div>
                      )}
                      <div className="p-5">
                        <p className="font-serif text-base text-ink">{event.title}</p>
                        <p className="font-sans text-xs text-ink-muted mt-1">{event.venue}</p>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </section>
        )}

        {/* ── Instagram CTA ─────────────────────────────────────────── */}
        <section className="py-20 sm:py-28 px-4 bg-warm-sand">
          <div className="max-w-xl mx-auto text-center">
            <p className="font-angella text-4xl text-ink-muted/50 leading-none mb-3">follow us</p>
            <h2 className="font-serif text-4xl sm:text-5xl text-ink mb-4">Stay in the Loop</h2>
            <div className="w-16 h-px bg-warm-pebble mx-auto mb-4" />
            <p className="font-sans text-base text-ink-muted mb-10 leading-relaxed">
              Behind-the-scenes, upcoming announcements, and moments
              from our hangouts — all on Instagram.
            </p>
            <a
              href={s?.instagram_url ?? 'https://www.instagram.com/houseofhangouts'}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary inline-flex items-center gap-2 px-8"
            >
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/>
              </svg>
              @houseofhangouts
            </a>
          </div>
        </section>
      </main>

      <Footer settings={s} />
    </>
  )
}
