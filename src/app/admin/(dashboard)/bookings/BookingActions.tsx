'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { CheckCircle2, XCircle } from 'lucide-react'

export default function BookingActions({ bookingId }: { bookingId: string }) {
  const router = useRouter()
  const [rejectReason, setRejectReason] = useState('')
  const [showRejectForm, setShowRejectForm] = useState(false)
  const [loading, setLoading] = useState<'confirm' | 'reject' | null>(null)

  async function handleConfirm() {
    setLoading('confirm')
    const res = await fetch(`/api/bookings/${bookingId}/confirm`, { method: 'POST' })
    setLoading(null)
    if (res.ok) {
      router.refresh()
    } else {
      const json = await res.json()
      alert(json.error ?? 'Failed to confirm')
    }
  }

  async function handleReject() {
    setLoading('reject')
    const res = await fetch(`/api/bookings/${bookingId}/reject`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reason: rejectReason }),
    })
    setLoading(null)
    if (res.ok) {
      router.refresh()
    } else {
      const json = await res.json()
      alert(json.error ?? 'Failed to reject')
    }
  }

  if (showRejectForm) {
    return (
      <div className="flex flex-col gap-2 shrink-0 min-w-[200px]">
        <textarea
          value={rejectReason}
          onChange={(e) => setRejectReason(e.target.value)}
          placeholder="Rejection reason (optional)"
          className="input-base text-xs resize-none"
          rows={2}
        />
        <div className="flex gap-2">
          <button
            onClick={handleReject}
            disabled={loading === 'reject'}
            className="btn-primary text-xs px-3 py-1.5 flex items-center gap-1"
          >
            {loading === 'reject' ? (
              <span className="spinner w-3 h-3" />
            ) : (
              <XCircle size={13} />
            )}
            Reject
          </button>
          <button
            onClick={() => setShowRejectForm(false)}
            className="btn-ghost text-xs"
          >
            Cancel
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-row sm:flex-col gap-2 shrink-0">
      <button
        onClick={handleConfirm}
        disabled={loading !== null}
        className="btn-primary text-xs px-3 py-1.5 flex items-center gap-1"
      >
        {loading === 'confirm' ? (
          <span className="spinner w-3 h-3" />
        ) : (
          <CheckCircle2 size={13} />
        )}
        Confirm
      </button>
      <button
        onClick={() => setShowRejectForm(true)}
        disabled={loading !== null}
        className="btn-ghost text-xs border border-warm-stone flex items-center gap-1"
      >
        <XCircle size={13} className="text-red-400" />
        Reject
      </button>
    </div>
  )
}
