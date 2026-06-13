import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient, createClient } from '@/lib/supabase/server'
import { sendRejectionEmail } from '@/lib/resend'
import type { Booking, Event } from '@/types'

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const authClient = createClient()
  const { data: { user } } = await authClient.auth.getUser()
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const supabase = createAdminClient()
  const bookingId = params.id
  const body = await req.json().catch(() => ({}))
  const reason: string | undefined = body.reason?.trim() || undefined

  const { data: booking, error } = await supabase
    .from('bookings')
    .select('*, events(*)')
    .eq('id', bookingId)
    .single()

  if (error || !booking) {
    return NextResponse.json({ error: 'Booking not found' }, { status: 404 })
  }

  const b = booking as Booking & { events: Event }

  if (b.status === 'rejected') {
    return NextResponse.json({ error: 'Already rejected' }, { status: 400 })
  }

  const { error: updateError } = await supabase
    .from('bookings')
    .update({ status: 'rejected', rejection_reason: reason ?? null })
    .eq('id', bookingId)

  if (updateError) {
    return NextResponse.json({ error: 'Failed to reject booking' }, { status: 500 })
  }

  // Send rejection email (non-blocking)
  const emailResult = await sendRejectionEmail(
    { ...b, status: 'rejected', rejection_reason: reason ?? null },
    b.events,
    reason
  )

  if (!emailResult.success) {
    console.error('Rejection email failed:', emailResult.error)
  }

  return NextResponse.json({ success: true })
}
