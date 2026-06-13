'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Trash2 } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

export default function DeleteEventButton({ eventId }: { eventId: string }) {
  const router = useRouter()
  const [confirming, setConfirming] = useState(false)
  const [deleting, setDeleting] = useState(false)

  async function handleDelete() {
    setDeleting(true)
    const supabase = createClient()
    await supabase.from('events').update({ status: 'cancelled' }).eq('id', eventId)
    router.push('/admin/events')
    router.refresh()
  }

  if (confirming) {
    return (
      <div className="flex items-center gap-2">
        <span className="font-sans text-xs text-ink-muted">Sure?</span>
        <button
          onClick={handleDelete}
          disabled={deleting}
          className="font-sans text-xs text-red-600 hover:underline"
        >
          {deleting ? 'Cancelling…' : 'Yes, cancel event'}
        </button>
        <button
          onClick={() => setConfirming(false)}
          className="font-sans text-xs text-ink-muted hover:underline"
        >
          No
        </button>
      </div>
    )
  }

  return (
    <button
      onClick={() => setConfirming(true)}
      className="btn-ghost flex items-center gap-1.5 text-xs text-red-500 hover:bg-red-50"
    >
      <Trash2 size={13} />
      Cancel Event
    </button>
  )
}
