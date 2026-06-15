'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import Image from 'next/image'
import { Upload, X, AlertCircle } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { getEmbedUrl } from '@/lib/utils'
import type { Event, EventCategory, EventStatus } from '@/types'

const schema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters'),
  description: z.string().optional(),
  date: z.string().min(1, 'Date is required'),
  time: z.string().min(1, 'Time is required'),
  venue: z.string().min(3, 'Venue is required'),
  capacity: z.number().min(1).max(200),
  price: z.number().min(0),
  status: z.enum(['upcoming', 'sold_out', 'past', 'cancelled']),
  category_id: z.string().optional(),
  video_embed_url: z.string().url('Enter a valid URL').or(z.literal('')).optional(),
})

type FormData = z.infer<typeof schema>

interface EventFormProps {
  event?: Event
  mode: 'create' | 'edit'
  categories: EventCategory[]
}

export default function EventForm({ event, mode, categories }: EventFormProps) {
  const router = useRouter()
  const [poster, setPoster] = useState<File | null>(null)
  const [posterPreview, setPosterPreview] = useState<string | null>(
    event?.poster_image_url ?? null
  )
  const [posterError, setPosterError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [apiError, setApiError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: event
      ? {
          title: event.title,
          description: event.description ?? '',
          date: event.date,
          time: event.time.slice(0, 5),
          venue: event.venue,
          capacity: event.capacity,
          price: event.price,
          status: event.status,
          category_id: event.category_id ?? '',
          video_embed_url: event.video_embed_url ?? '',
        }
      : {
          status: 'upcoming',
          price: 0,
          capacity: 100,
          category_id: '',
          video_embed_url: '',
        },
  })

  const videoUrl = watch('video_embed_url')
  const embedUrl = videoUrl ? getEmbedUrl(videoUrl) : null

  function handlePosterChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 2 * 1024 * 1024) {
      setPosterError('Image must be under 2 MB')
      return
    }
    if (!file.type.startsWith('image/')) {
      setPosterError('Please upload an image')
      return
    }
    setPosterError(null)
    setPoster(file)
    setPosterPreview(URL.createObjectURL(file))
  }

  async function onSubmit(data: FormData) {
    setSubmitting(true)
    setApiError(null)

    const supabase = createClient()
    let poster_image_url = event?.poster_image_url ?? null

    if (poster) {
      const ext = poster.type.split('/')[1] ?? 'jpg'
      const path = `posters/${Date.now()}_${Math.random().toString(36).slice(2)}.${ext}`
      const bytes = await poster.arrayBuffer()
      const { error: uploadErr } = await supabase.storage
        .from('event-posters')
        .upload(path, bytes, { contentType: poster.type })

      if (uploadErr) {
        setApiError('Failed to upload poster image')
        setSubmitting(false)
        return
      }

      const { data: { publicUrl } } = supabase.storage
        .from('event-posters')
        .getPublicUrl(path)
      poster_image_url = publicUrl
    }

    const payload = {
      title: data.title,
      description: data.description || null,
      date: data.date,
      time: data.time,
      venue: data.venue,
      capacity: data.capacity,
      price: data.price,
      status: data.status as EventStatus,
      poster_image_url,
      category_id: data.category_id || null,
      video_embed_url: data.video_embed_url || null,
    }

    if (mode === 'create') {
      const { error } = await supabase.from('events').insert(payload)
      if (error) {
        setApiError(error.message)
        setSubmitting(false)
        return
      }
    } else if (event) {
      const { error } = await supabase
        .from('events')
        .update(payload)
        .eq('id', event.id)
      if (error) {
        setApiError(error.message)
        setSubmitting(false)
        return
      }
    }

    router.push('/admin/events')
    router.refresh()
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 max-w-2xl">
      {/* Poster image */}
      <div>
        <label className="block font-sans text-sm font-medium text-ink mb-2">
          Event Poster
          <span className="font-normal text-ink-muted ml-1">(max 2 MB)</span>
        </label>
        {posterPreview ? (
          <div className="relative">
            <div className="relative w-full sm:w-64 aspect-[4/3] rounded-xl overflow-hidden border border-warm-stone bg-warm-cream">
              <Image src={posterPreview} alt="Poster preview" fill className="object-cover" />
            </div>
            <button
              type="button"
              onClick={() => { setPoster(null); setPosterPreview(null) }}
              className="absolute top-2 left-2 w-7 h-7 bg-warm-sand rounded-full flex items-center justify-center shadow border border-warm-stone"
            >
              <X size={13} />
            </button>
          </div>
        ) : (
          <label className="flex items-center justify-center gap-3 border-2 border-dashed border-warm-stone rounded-xl p-6 cursor-pointer hover:border-brand transition-colors bg-warm-sand w-full sm:w-64">
            <Upload size={20} className="text-ink-faint" />
            <span className="font-sans text-sm text-ink-muted">Upload poster</span>
            <input type="file" accept="image/*" className="sr-only" onChange={handlePosterChange} />
          </label>
        )}
        {posterError && <p className="font-sans text-xs text-red-400 mt-1">{posterError}</p>}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Title */}
        <div className="sm:col-span-2">
          <label className="block font-sans text-sm font-medium text-ink mb-1.5">Event Title *</label>
          <input {...register('title')} type="text" className="input-base" placeholder="e.g. Sunday Jam at Café XYZ" />
          {errors.title && <p className="font-sans text-xs text-red-400 mt-1">{errors.title.message}</p>}
        </div>

        {/* Description */}
        <div className="sm:col-span-2">
          <label className="block font-sans text-sm font-medium text-ink mb-1.5">Description</label>
          <textarea
            {...register('description')}
            rows={4}
            className="input-base resize-none"
            placeholder="Tell people what to expect…"
          />
        </div>

        {/* Category */}
        {categories.length > 0 && (
          <div className="sm:col-span-2">
            <label className="block font-sans text-sm font-medium text-ink mb-1.5">Event Category</label>
            <select {...register('category_id')} className="input-base">
              <option value="">No category</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          </div>
        )}

        {/* Date */}
        <div>
          <label className="block font-sans text-sm font-medium text-ink mb-1.5">Date *</label>
          <input {...register('date')} type="date" className="input-base" />
          {errors.date && <p className="font-sans text-xs text-red-400 mt-1">{errors.date.message}</p>}
        </div>

        {/* Time */}
        <div>
          <label className="block font-sans text-sm font-medium text-ink mb-1.5">Start Time *</label>
          <input {...register('time')} type="time" className="input-base" />
          {errors.time && <p className="font-sans text-xs text-red-400 mt-1">{errors.time.message}</p>}
        </div>

        {/* Venue */}
        <div className="sm:col-span-2">
          <label className="block font-sans text-sm font-medium text-ink mb-1.5">Venue *</label>
          <input {...register('venue')} type="text" className="input-base" placeholder="Venue name, address" />
          {errors.venue && <p className="font-sans text-xs text-red-400 mt-1">{errors.venue.message}</p>}
        </div>

        {/* Capacity */}
        <div>
          <label className="block font-sans text-sm font-medium text-ink mb-1.5">
            Capacity *
            {event && (
              <span className="font-normal text-ink-muted ml-1">({event.tickets_sold} sold)</span>
            )}
          </label>
          <input
            {...register('capacity', { valueAsNumber: true })}
            type="number"
            min={1}
            max={200}
            className="input-base"
          />
          {errors.capacity && <p className="font-sans text-xs text-red-400 mt-1">{errors.capacity.message}</p>}
        </div>

        {/* Price */}
        <div>
          <label className="block font-sans text-sm font-medium text-ink mb-1.5">Price per Ticket (₹) *</label>
          <input
            {...register('price', { valueAsNumber: true })}
            type="number"
            min={0}
            step={50}
            className="input-base"
            placeholder="0 for free"
          />
          {errors.price && <p className="font-sans text-xs text-red-400 mt-1">{errors.price.message}</p>}
        </div>

        {/* Status */}
        <div>
          <label className="block font-sans text-sm font-medium text-ink mb-1.5">Status *</label>
          <select {...register('status')} className="input-base">
            <option value="upcoming">Upcoming</option>
            <option value="sold_out">Sold Out</option>
            <option value="past">Past</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        {/* Video embed URL */}
        <div className="sm:col-span-2">
          <label className="block font-sans text-sm font-medium text-ink mb-1.5">
            Video Embed URL
            <span className="font-normal text-ink-muted ml-1">(YouTube or Instagram Reel)</span>
          </label>
          <input
            {...register('video_embed_url')}
            type="url"
            className="input-base"
            placeholder="https://youtu.be/... or https://www.instagram.com/reel/..."
          />
          {errors.video_embed_url && (
            <p className="font-sans text-xs text-red-400 mt-1">{errors.video_embed_url.message}</p>
          )}
          {embedUrl && (
            <div className="mt-3 relative aspect-video rounded-xl overflow-hidden bg-black w-full sm:w-80">
              <iframe
                src={embedUrl}
                className="absolute inset-0 w-full h-full"
                allowFullScreen
                title="Video preview"
              />
            </div>
          )}
        </div>
      </div>

      {apiError && (
        <div className="bg-red-950 border border-red-800 rounded-xl p-4 flex items-start gap-2">
          <AlertCircle size={15} className="text-red-400 shrink-0 mt-0.5" />
          <p className="font-sans text-sm text-red-300">{apiError}</p>
        </div>
      )}

      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          disabled={submitting}
          className="btn-primary flex items-center gap-2"
        >
          {submitting ? (
            <>
              <span className="spinner w-4 h-4" />
              Saving…
            </>
          ) : mode === 'create' ? (
            'Create Event'
          ) : (
            'Save Changes'
          )}
        </button>
        <button
          type="button"
          onClick={() => router.back()}
          className="btn-ghost"
        >
          Cancel
        </button>
      </div>
    </form>
  )
}
