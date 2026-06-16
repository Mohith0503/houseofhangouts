import { Metadata } from 'next'
import Navbar from '@/components/public/Navbar'
import Footer from '@/components/public/Footer'
import { createClient } from '@/lib/supabase/server'
import type { AdminSettings } from '@/types'

export const metadata: Metadata = {
  title: 'FAQ & Refund Policy',
  description: 'Frequently asked questions about House of Hangouts events, bookings, and our refund policy.',
}

const faqs = [
  {
    q: 'How do I book a ticket?',
    a: 'Find an upcoming event on our homepage, click on it, and fill the booking form. For paid events, you pay via UPI and upload your payment screenshot along with the UTR reference number.',
  },
  {
    q: 'How long does verification take?',
    a: "We typically verify payments within 2–6 hours during the day. You'll receive your ticket QR code via email as soon as it's confirmed.",
  },
  {
    q: "What if I don't receive my email ticket?",
    a: "Check your spam/promotions folder first. If it's not there, DM us on Instagram with your booking ID and we'll sort it out.",
  },
  {
    q: 'Can I transfer my ticket to someone else?',
    a: 'Tickets are non-transferable. The name on the booking must match the person attending.',
  },
  {
    q: 'How many tickets can I book per person?',
    a: 'You can book up to 10 tickets per transaction. These can be for your group.',
  },
  {
    q: 'What should I bring to the event?',
    a: 'Just yourself and your QR code ticket (on your phone or printed). Some venues may require a valid ID.',
  },
  {
    q: 'What types of events does House of Hangouts host?',
    a: "We host a wide range of curated experiences — live jam sessions, birthday parties, family gatherings, corporate events, private parties, anniversaries, and more. Check our events page for what's coming up.",
  },
  {
    q: 'Are events suitable for children?',
    a: 'It depends on the event type. Each event page will mention if there are age restrictions. Children must be accompanied by a parent or guardian.',
  },
  {
    q: 'What happens if my payment is rejected?',
    a: "You'll receive an email with the reason. Common reasons include: unreadable screenshot, UTR mismatch, or duplicate reference. Contact us on Instagram to resolve it.",
  },
]

export default async function FAQPage() {
  const supabase = createClient()
  const { data: settings } = await supabase.from('admin_settings').select('*').single()
  const s = settings as AdminSettings | null

  return (
    <>
      <Navbar />

      <main className="pt-16 pb-20">
        {/* Header */}
        <section className="py-20 sm:py-28 px-4 text-center">
          <div className="max-w-2xl mx-auto">
            <p className="font-angella text-4xl text-ink-muted/40 leading-none mb-2">answers &amp; policies</p>
            <h1 className="font-display text-7xl sm:text-8xl text-ink leading-[0.9] mb-5">FAQ</h1>
            <div className="flex items-center gap-3 max-w-[180px] mx-auto mb-5">
              <div className="flex-1 h-px bg-warm-pebble" />
              <span className="text-ink-muted text-xs">✦</span>
              <div className="flex-1 h-px bg-warm-pebble" />
            </div>
            <p className="font-sans text-base text-ink-muted">
              Can&apos;t find your answer? Reach us on{' '}
              <a
                href={s?.instagram_url ?? 'https://www.instagram.com/houseofhangouts'}
                target="_blank"
                rel="noopener noreferrer"
                className="text-ink underline underline-offset-2 hover:text-ink-muted transition-colors"
              >
                Instagram
              </a>
              .
            </p>
          </div>
        </section>

        {/* FAQs */}
        <section className="pb-16 px-4">
          <div className="max-w-2xl mx-auto divide-y divide-warm-stone">
            {faqs.map((item, i) => (
              <div key={i} className="py-8">
                <div className="flex items-start gap-6">
                  <span className="font-sans text-xs text-ink-faint tabular-nums mt-1 shrink-0">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <div>
                    <h3 className="font-serif text-xl text-ink mb-2">{item.q}</h3>
                    <p className="font-sans text-sm text-ink-muted leading-relaxed">{item.a}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Refund Policy */}
        <section className="py-16 px-4 bg-warm-sand">
          <div className="max-w-2xl mx-auto">
            <p className="section-label mb-3">Legal</p>
            <h2 className="font-serif text-4xl text-ink mb-8">Refund Policy</h2>
            <div className="card p-7">
              <p className="font-sans text-sm text-ink-muted leading-relaxed whitespace-pre-line">
                {s?.refund_policy_text ||
                  `All sales are final. In case of event cancellation, a full refund will be issued within 7 business days to the original payment method.\n\nIf you are unable to attend a confirmed event, please contact us at least 48 hours in advance on Instagram. We may offer a credit towards a future event at our discretion.\n\nNo refunds will be issued for no-shows.`}
              </p>
            </div>
          </div>
        </section>
      </main>

      <Footer settings={s} />
    </>
  )
}
