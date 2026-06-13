import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient, createClient } from '@/lib/supabase/server'
import { generateQRCode } from '@/lib/qr'
import { sendConfirmationEmail } from '@/lib/resend'
import type { Booking, Event, QRPayload } from '@/types'

export async function POST(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const authClient = createClient()
  const { data: { user } } = await authClient.auth.getUser()
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const supabase = createAdminClient()
  const bookingId = params.id

  // Fetch booking + event
  const { data: booking, error } = await supabase
    .from('bookings')
    .select('*, events(*)')
    .eq('id', bookingId)
    .single()

  if (error || !booking) {
    return NextResponse.json({ error: 'Booking not found' }, { status: 404 })
  }

  const b = booking as Booking & { events: Event }

  if (b.status === 'confirmed') {
    return NextResponse.json({ error: 'Already confirmed' }, { status: 400 })
  }

  // Generate QR payload
  const qrPayload: QRPayload = {
    bookingId: b.id,
    eventId: b.event_id,
    customerName: b.customer_name,
    numTickets: b.num_tickets,
    v: 1,
  }

  const qrDataUrl = await generateQRCode(qrPayload)

  // Upload QR to Supabase Storage
  const qrPath = `tickets/${b.id}.png`
  const base64Data = qrDataUrl.replace(/^data:image\/png;base64,/, '')
  const qrBuffer = Buffer.from(base64Data, 'base64')

  const { error: qrUploadError } = await supabase.storage
    .from('event-posters')
    .upload(qrPath, qrBuffer, {
      contentType: 'image/png',
      upsert: true,
    })

  let qrCodeUrl: string | null = null
  if (!qrUploadError) {
    const { data: { publicUrl } } = supabase.storage
      .from('event-posters')
      .getPublicUrl(qrPath)
    qrCodeUrl = publicUrl
  }

  // Update booking to confirmed
  const { error: updateError } = await supabase
    .from('bookings')
    .update({
      status: 'confirmed',
      qr_code_data: JSON.stringify(qrPayload),
      qr_code_url: qrCodeUrl,
    })
    .eq('id', bookingId)

  if (updateError) {
    return NextResponse.json({ error: 'Failed to confirm booking' }, { status: 500 })
  }

  // Send confirmation email (non-blocking — log errors but don't fail)
  const emailResult = await sendConfirmationEmail(
    { ...b, status: 'confirmed', qr_code_url: qrCodeUrl },
    b.events,
    qrDataUrl
  )

  if (!emailResult.success) {
    console.error('Email send failed:', emailResult.error)
  }

  return NextResponse.json({ success: true, qrCodeUrl })
}
