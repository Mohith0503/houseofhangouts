'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import Image from 'next/image'
import { Upload, X, AlertCircle, CheckCircle2 } from 'lucide-react'
import { formatCurrency } from '@/lib/utils'
import type { Event, AdminSettings } from '@/types'

const schema = z.object({
  customer_name: z.string().min(2, 'Name must be at least 2 characters'),
  phone: z
    .string()
    .regex(/^\d{10}$/, 'Enter a valid 10-digit mobile number'),
  email: z.string().email('Enter a valid email address'),
  num_tickets: z.number().min(1).max(10),
  utr_reference: z
    .string()
    .min(6, 'Enter the UTR / transaction reference number'),
})

type FormData = z.infer<typeof schema>

interface BookingFormProps {
  event: Event
  settings: AdminSettings | null
  spotsLeft: number
}

export default function BookingForm({ event, settings, spotsLeft }: BookingFormProps) {
  const [screenshot, setScreenshot] = useState<File | null>(null)
  const [screenshotPreview, setScreenshotPreview] = useState<string | null>(null)
  const [screenshotError, setScreenshotError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState<string | null>(null)
  const [apiError, setApiError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { num_tickets: 1 },
  })

  const numTickets = watch('num_tickets') || 1
  const totalAmount = numTickets * event.price

  function handleScreenshot(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 5 * 1024 * 1024) {
      setScreenshotError('File must be under 5 MB')
      return
    }
    if (!file.type.startsWith('image/')) {
      setScreenshotError('Please upload an image file')
      return
    }
    setScreenshotError(null)
    setScreenshot(file)
    setScreenshotPreview(URL.createObjectURL(file))
  }

  async function onSubmit(data: FormData) {
    if (event.price > 0 && !screenshot) {
      setScreenshotError('Please upload your payment screenshot')
      return
    }

    setSubmitting(true)
    setApiError(null)

    try {
      const formData = new FormData()
      formData.append('event_id', event.id)
      formData.append('customer_name', data.customer_name)
      formData.append('phone', data.phone)
      formData.append('email', data.email)
      formData.append('num_tickets', String(data.num_tickets))
      formData.append('amount', String(totalAmount))
      formData.append('utr_reference', data.utr_reference)
      if (screenshot) formData.append('payment_screenshot', screenshot)

      const res = await fetch('/api/bookings', {
        method: 'POST',
        body: formData,
      })

      const json = await res.json()

      if (!res.ok) {
        setApiError(json.error ?? 'Something went wrong. Please try again.')
        return
      }

      setSuccess(json.bookingId)

      // WhatsApp Redirect
      const text = `Hi, I am confirming my booking. Name: ${data.customer_name}, Mobile: ${data.phone}, Email: ${data.email}, UTR: ${data.utr_reference}. I will attach my payment screenshot below.`
      const whatsappUrl = `https://wa.me/YOUR_PHONE_NUMBER?text=${encodeURIComponent(text)}`
      window.location.href = whatsappUrl
    } catch {
      setApiError('Network error. Please check your connection and try again.')
    } finally {
      setSubmitting(false)
    }
  }

  if (success) {
    return (
      <div className="text-center py-8">
        <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-4">
          <CheckCircle2 className="w-8 h-8 text-green-600" />
        </div>
        <h3 className="font-serif text-xl text-ink mb-2">Booking received!</h3>
        <p className="font-sans text-sm text-ink-muted mb-6 leading-relaxed">
          We&apos;ve received your booking and payment details. Our team will verify your
          payment and send your ticket to <strong>{watch('email')}</strong> within a few hours.
        </p>
        <a
          href={`/booking/confirmation?id=${success}`}
          className="btn-primary inline-block"
        >
          View Booking Status
        </a>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      {/* UPI Payment section */}
      {event.price > 0 && (
        <div className="bg-brand-50 border border-brand-200 rounded-2xl p-5 mb-6">
          <p className="section-label mb-3">Step 1 — Pay via UPI</p>
          <p className="font-sans text-sm text-ink-muted mb-4">
            Pay <strong className="text-ink">{formatCurrency(totalAmount)}</strong> for{' '}
            <strong className="text-ink">{numTickets} ticket{numTickets > 1 ? 's' : ''}</strong> using
            any UPI app (PhonePe, GPay, Paytm, etc.)
          </p>

          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
            {settings?.upi_qr_image_url && (
              <div className="relative w-36 h-36 rounded-xl overflow-hidden border border-warm-stone shrink-0 bg-white">
                <Image
                  src={settings.upi_qr_image_url}
                  alt="UPI QR Code"
                  fill
                  className="object-contain p-2"
                />
              </div>
            )}
            <div className="w-full">
              {settings?.upi_id && (
                <div className="bg-white rounded-xl px-4 py-3 border border-warm-stone flex items-center gap-2">
                  <span className="font-sans text-sm text-ink-muted">UPI ID:</span>
                  <span className="font-sans font-semibold text-ink text-sm">{settings.upi_id}</span>
                  <button
                    type="button"
                    onClick={() => navigator.clipboard.writeText(settings.upi_id)}
                    className="text-brand hover:text-brand-dark text-xs font-sans"
                  >
                    Copy
                  </button>
                </div>
              )}
              <p className="font-sans text-xs text-ink-muted mt-2">
                After payment, save the screenshot and note the UTR / transaction ID.
              </p>
            </div>
          </div>
        </div>
      )}

      <div>
        <p className="section-label mb-4">
          {event.price > 0 ? 'Step 2 — Fill your details' : 'Your details'}
        </p>
      </div>

      {/* Ticket count */}
      <div>
        <label className="block font-sans text-sm font-medium text-ink mb-1.5">
          Number of Tickets
        </label>
        <select
          {...register('num_tickets', { valueAsNumber: true })}
          className="input-base"
        >
          {Array.from({ length: Math.min(10, spotsLeft) }, (_, i) => i + 1).map((n) => (
            <option key={n} value={n}>
              {n} ticket{n > 1 ? 's' : ''}{event.price > 0 ? ` — ${formatCurrency(n * event.price)}` : ''}
            </option>
          ))}
        </select>
        {errors.num_tickets && (
          <p className="font-sans text-xs text-red-500 mt-1">{errors.num_tickets.message}</p>
        )}
      </div>

      {/* Name */}
      <div>
        <label className="block font-sans text-sm font-medium text-ink mb-1.5">
          Full Name
        </label>
        <input
          {...register('customer_name')}
          type="text"
          placeholder="Your name"
          className="input-base"
        />
        {errors.customer_name && (
          <p className="font-sans text-xs text-red-500 mt-1">{errors.customer_name.message}</p>
        )}
      </div>

      {/* Phone */}
      <div>
        <label className="block font-sans text-sm font-medium text-ink mb-1.5">
          Mobile Number
        </label>
        <input
          {...register('phone')}
          type="tel"
          placeholder="10-digit mobile number"
          className="input-base"
        />
        {errors.phone && (
          <p className="font-sans text-xs text-red-500 mt-1">{errors.phone.message}</p>
        )}
      </div>

      {/* Email */}
      <div>
        <label className="block font-sans text-sm font-medium text-ink mb-1.5">
          Email Address
          <span className="font-sans text-xs text-ink-muted font-normal ml-1">(ticket will be sent here)</span>
        </label>
        <input
          {...register('email')}
          type="email"
          placeholder="your@email.com"
          className="input-base"
        />
        {errors.email && (
          <p className="font-sans text-xs text-red-500 mt-1">{errors.email.message}</p>
        )}
      </div>

      {/* UTR + Screenshot — only for paid events */}
      {event.price > 0 && (
        <>
          <div>
            <label className="block font-sans text-sm font-medium text-ink mb-1.5">
              UTR / Transaction Reference Number
            </label>
            <input
              {...register('utr_reference')}
              type="text"
              placeholder="e.g. 427483920156"
              className="input-base font-mono"
            />
            {errors.utr_reference && (
              <p className="font-sans text-xs text-red-500 mt-1">{errors.utr_reference.message}</p>
            )}
          </div>

          <div>
            <label className="block font-sans text-sm font-medium text-ink mb-1.5">
              Payment Screenshot
            </label>
            {screenshotPreview ? (
              <div className="relative">
                <div className="relative w-full aspect-[4/3] rounded-xl overflow-hidden border border-warm-stone bg-warm-sand">
                  <Image src={screenshotPreview} alt="Payment screenshot" fill className="object-contain" />
                </div>
                <button
                  type="button"
                  onClick={() => { setScreenshot(null); setScreenshotPreview(null) }}
                  className="absolute top-2 right-2 w-7 h-7 bg-white rounded-full flex items-center justify-center shadow border border-warm-stone hover:bg-red-50"
                >
                  <X size={14} className="text-ink-muted" />
                </button>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center gap-2 border-2 border-dashed border-warm-stone rounded-xl p-8 cursor-pointer hover:border-brand transition-colors bg-warm-cream/50">
                <Upload size={24} className="text-ink-faint" />
                <span className="font-sans text-sm text-ink-muted">Tap to upload screenshot</span>
                <span className="font-sans text-xs text-ink-faint">JPG, PNG up to 5 MB</span>
                <input
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={handleScreenshot}
                />
              </label>
            )}
            {screenshotError && (
              <p className="font-sans text-xs text-red-500 mt-1 flex items-center gap-1">
                <AlertCircle size={12} /> {screenshotError}
              </p>
            )}
          </div>
        </>
      )}

      {/* Free event: still need a hidden utr field */}
      {event.price === 0 && (
        <input type="hidden" {...register('utr_reference')} value="FREE" />
      )}

      {apiError && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3">
          <AlertCircle size={16} className="text-red-500 shrink-0 mt-0.5" />
          <p className="font-sans text-sm text-red-700">{apiError}</p>
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="btn-primary w-full flex items-center justify-center gap-2"
      >
        {submitting ? (
          <>
            <span className="spinner w-4 h-4" />
            Submitting…
          </>
        ) : (
          event.price > 0
            ? `Confirm Booking — ${formatCurrency(totalAmount)}`
            : 'Book My Spot — Free'
        )}
      </button>

      <p className="font-sans text-xs text-ink-faint text-center leading-relaxed">
        By booking you agree to our{' '}
        <a href="/faq" className="text-brand hover:underline">
          refund policy
        </a>
        . Your ticket will be emailed after payment verification.
      </p>
    </form>
  )
}
