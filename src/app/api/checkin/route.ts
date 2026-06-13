import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient, createClient } from '@/lib/supabase/server'
import { parseQRPayload } from '@/lib/qr'
import type { Booking } from '@/types'

export async function POST(req: NextRequest) {
  const authClient = createClient()
  const { data: { user } } = await authClient.auth.getUser()
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const supabase = createAdminClient()
  const body = await req.json()
  const { qrData } = body

  if (!qrData) {
    return NextResponse.json({ error: 'No QR data provided' }, { status: 400 })
  }

  const payload = parseQRPayload(qrData)
  if (!payload) {
    return NextResponse.json({ error: 'Invalid QR code' }, { status: 400 })
  }

  const { data: booking, error } = await supabase
    .from('bookings')
    .select('*')
    .eq('id', payload.bookingId)
    .single()

  if (error || !booking) {
    return NextResponse.json({ error: 'Booking not found' }, { status: 404 })
  }

  const b = booking as Booking

  if (b.status !== 'confirmed') {
    return NextResponse.json(
      { error: `Cannot check in — booking status is "${b.status}"` },
      { status: 400 }
    )
  }

  if (b.checked_in) {
    return NextResponse.json(
      {
        warning: 'duplicate_scan',
        message: 'This ticket has already been scanned!',
        booking: {
          id: b.id,
          customerName: b.customer_name,
          numTickets: b.num_tickets,
          checkedInAt: b.checked_in_at,
        },
      },
      { status: 200 }
    )
  }

  const { error: updateError } = await supabase
    .from('bookings')
    .update({ checked_in: true, checked_in_at: new Date().toISOString() })
    .eq('id', b.id)

  if (updateError) {
    return NextResponse.json({ error: 'Failed to check in' }, { status: 500 })
  }

  return NextResponse.json({
    success: true,
    booking: {
      id: b.id,
      customerName: b.customer_name,
      numTickets: b.num_tickets,
      email: b.email,
    },
  })
}
