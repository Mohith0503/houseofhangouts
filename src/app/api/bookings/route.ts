import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'
import type { Booking } from '@/types'

const MAX_SCREENSHOT_SIZE = 5 * 1024 * 1024 // 5 MB

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData()

    const event_id = formData.get('event_id') as string
    const customer_name = (formData.get('customer_name') as string)?.trim()
    const phone = (formData.get('phone') as string)?.trim()
    const email = (formData.get('email') as string)?.trim().toLowerCase()
    const num_tickets = parseInt(formData.get('num_tickets') as string)
    const amount = parseFloat(formData.get('amount') as string)
    const utr_reference = (formData.get('utr_reference') as string)?.trim() || null
    const screenshotFile = formData.get('payment_screenshot') as File | null

    // Basic validation
    if (!event_id || !customer_name || !phone || !email || !num_tickets || isNaN(amount)) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    if (!/^[6-9]\d{9}$/.test(phone)) {
      return NextResponse.json({ error: 'Invalid phone number' }, { status: 400 })
    }

    if (num_tickets < 1 || num_tickets > 10) {
      return NextResponse.json({ error: 'Invalid ticket count' }, { status: 400 })
    }

    const supabase = createAdminClient()

    // Upload screenshot to Supabase Storage (if provided)
    let payment_screenshot_url: string | null = null
    if (screenshotFile && screenshotFile.size > 0) {
      if (screenshotFile.size > MAX_SCREENSHOT_SIZE) {
        return NextResponse.json({ error: 'Screenshot must be under 5 MB' }, { status: 400 })
      }
      if (!screenshotFile.type.startsWith('image/')) {
        return NextResponse.json({ error: 'Screenshot must be an image' }, { status: 400 })
      }

      const ext = screenshotFile.type.split('/')[1] ?? 'jpg'
      const path = `${event_id}/${Date.now()}_${Math.random().toString(36).slice(2)}.${ext}`
      const bytes = await screenshotFile.arrayBuffer()

      const { error: uploadError } = await supabase.storage
        .from('payment-screenshots')
        .upload(path, bytes, { contentType: screenshotFile.type })

      if (uploadError) {
        console.error('Screenshot upload error:', uploadError)
        return NextResponse.json({ error: 'Failed to upload screenshot' }, { status: 500 })
      }

      const { data: { publicUrl } } = supabase.storage
        .from('payment-screenshots')
        .getPublicUrl(path)

      payment_screenshot_url = publicUrl
    }

    // Atomically claim tickets via DB function
    const { data: booking, error: rpcError } = await supabase
      .rpc('create_booking', {
        p_event_id: event_id,
        p_customer_name: customer_name,
        p_phone: phone,
        p_email: email,
        p_num_tickets: num_tickets,
        p_amount: amount,
        p_payment_screenshot_url: payment_screenshot_url,
        p_utr_reference: utr_reference,
      })

    if (rpcError) {
      const msg = rpcError.message ?? ''
      if (msg.includes('Only') || msg.includes('not available')) {
        return NextResponse.json({ error: msg }, { status: 409 })
      }
      if (msg.includes('unique') || msg.includes('utr')) {
        return NextResponse.json(
          { error: 'This UTR reference has already been used. Please check your transaction ID.' },
          { status: 409 }
        )
      }
      console.error('create_booking RPC error:', rpcError)
      return NextResponse.json({ error: 'Failed to create booking' }, { status: 500 })
    }

    return NextResponse.json(
      { success: true, bookingId: (booking as Booking).id },
      { status: 201 }
    )
  } catch (err) {
    console.error('POST /api/bookings error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
