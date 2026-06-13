import { Metadata } from 'next'
import Navbar from '@/components/public/Navbar'
import Footer from '@/components/public/Footer'
import EventCard from '@/components/public/EventCard'
import { createClient } from '@/lib/supabase/server'
import { getEmbedUrl } from '@/lib/utils'
import type { Event, AdminSettings } from '@/types'

export const metadata: Metadata = {
  title: 'Chinna Viramam — Pause. Feel. Connect.',
  description:
    'Intimate live jam sessions at your favourite cafes. Small crowds, real music, genuine connections.',
}

export const revalidate = 60

export default async function HomePage() {
  const supabase = createClient()

  const [{ data: events }, { data: settings }] = await Promise.all([
    supabase.from('events').select('*').order('date', { ascending: true }),
    supabase.from('admin_settings').select('*').single(),
  ])

  const upcomingEvents = (events as Event[] | null)?.filter(
    (e) => e.status === 'upcoming' || e.status === 'sold_out'
  ) ?? []

  const pastEvents = (events as Event[] | null)?.filter(
    (e) => e.status === 'past' && e.video_embed_url
  ) ?? []

  return (
    <>
      <Navbar />

      <main className="pt-14">
        {/* ── Hero ─────────────────────────────────────────────────── */}
        <section className="relative min-h-[90vh] flex flex-col items-center justify-center px-4 text-center overflow-hidden">
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-brand/5 rounded-full blur-3xl" />
          </div>

          <div className="relative max-w-2xl mx-auto animate-slide-up py-10 sm:py-0">
            <p className="section-label mb-4 sm:mb-6">Welcome to</p>

            <h1 className="font-telugu text-5xl sm:text-7xl text-ink mb-3 leading-tight">
              చిన్న విరామం
            </h1>

            <p className="font-serif text-xl sm:text-2xl text-ink-muted italic mb-2">
              Chinna Viramam
            </p>

            <div className="flex items-center justify-center gap-3 my-4 sm:my-6">
              <div className="h-px w-8 sm:w-12 bg-warm-pebble" />
              <p className="font-sans text-xs sm:text-sm tracking-[2px] sm:tracking-[3px] text-brand uppercase">
                Pause · Feel · Connect
              </p>
              <div className="h-px w-8 sm:w-12 bg-warm-pebble" />
            </div>

            <p className="font-sans text-base sm:text-lg text-ink-muted leading-relaxed max-w-xl mx-auto mb-8 sm:mb-10">
              Not a concert. Not a festival. Just a small gathering of music lovers,
              a live band, and 1–2 hours of pure, unfiltered music — at your favourite cafe.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <a href="#events" className="btn-primary self-center">
                See Upcoming Events
              </a>
              <a
                href={(settings as AdminSettings | null)?.instagram_url ?? 'https://www.instagram.com/chinna_viramam'}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-outline self-center"
              >
                Follow on Instagram
              </a>
            </div>
          </div>

          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
            <div className="w-5 h-8 rounded-full border border-warm-stone flex items-start justify-center pt-1.5">
              <div className="w-1 h-2 bg-ink-faint rounded-full" />
            </div>
          </div>
        </section>

        {/* ── The Concept ───────────────────────────────────────────── */}
        <section className="py-12 sm:py-20 px-4 bg-warm-sand">
          <div className="max-w-3xl mx-auto text-center">
            <p className="section-label mb-4">The Concept</p>
            <h2 className="font-serif text-3xl sm:text-4xl text-ink mb-6">
              Music should feel personal
            </h2>
            <p className="font-sans text-base text-ink-muted leading-relaxed mb-8">
              Big concerts are great — but there is something irreplaceable about hearing a band
              play in a room of 50–200 people. No barricades. No screens. Just the music, the
              room, and the people who chose to be there.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-left mt-10">
              {[
                { n: '≤ 200', label: 'Intimate crowd', desc: 'Small enough to feel every note.' },
                { n: '1–2 hr', label: 'Jam session', desc: 'Real, unscripted live music.' },
                { n: '☕', label: 'Cafe setting', desc: 'Your neighbourhood, your vibe.' },
              ].map((item) => (
                <div key={item.n} className="bg-warm-cream rounded-2xl p-6 border border-warm-stone">
                  <p className="font-serif text-3xl text-brand mb-2">{item.n}</p>
                  <p className="font-sans font-semibold text-ink text-sm mb-1">{item.label}</p>
                  <p className="font-sans text-xs text-ink-muted">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Upcoming Events ──────────────────────────────────────── */}
        <section id="events" className="py-12 sm:py-20 px-4">
          <div className="max-w-5xl mx-auto">
            <div className="mb-10">
              <p className="section-label mb-2">Don&apos;t miss out</p>
              <h2 className="font-serif text-3xl text-ink">Upcoming Sessions</h2>
            </div>

            {upcomingEvents.length === 0 ? (
              <div className="text-center py-20 border border-dashed border-warm-stone rounded-2xl">
                <p className="font-telugu text-2xl text-ink-faint mb-2">విరామం</p>
                <p className="font-sans text-ink-muted text-sm">
                  No upcoming sessions right now. Follow us on Instagram to be the first to know!
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {upcomingEvents.map((event) => (
                  <EventCard key={event.id} event={event} />
                ))}
              </div>
            )}
          </div>
        </section>

        {/* ── Past Highlights ──────────────────────────────────────── */}
        {pastEvents.length > 0 && (
          <section className="py-12 sm:py-20 px-4 bg-warm-sand">
            <div className="max-w-5xl mx-auto">
              <div className="mb-10">
                <p className="section-label mb-2">Relive the magic</p>
                <h2 className="font-serif text-3xl text-ink">Past Sessions</h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {pastEvents.map((event) => {
                  const embedUrl = getEmbedUrl(event.video_embed_url)
                  return (
                    <div key={event.id} className="card overflow-hidden">
                      {embedUrl && (
                        <div className="relative aspect-video bg-ink">
                          <iframe
                            src={embedUrl}
                            className="absolute inset-0 w-full h-full"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                            title={event.title}
                          />
                        </div>
                      )}
                      <div className="p-4">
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
        <section className="py-12 sm:py-20 px-4">
          <div className="max-w-2xl mx-auto text-center">
            <p className="section-label mb-4">Stay connected</p>
            <h2 className="font-serif text-3xl text-ink mb-4">
              Catch us on Instagram
            </h2>
            <p className="font-sans text-base text-ink-muted mb-8">
              Behind-the-scenes, upcoming announcements, and moments from our sessions —
              all on Instagram.
            </p>
            <a
              href={(settings as AdminSettings | null)?.instagram_url ?? 'https://www.instagram.com/chinna_viramam'}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary inline-flex items-center gap-2"
            >
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/>
              </svg>
              @chinna_viramam
            </a>
          </div>
        </section>
      </main>

      <Footer settings={settings as AdminSettings | null} />
    </>
  )
}
