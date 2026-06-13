import { Resend } from 'resend'
import type { Booking, Event } from '@/types'
import { formatEventDate, formatEventTime, formatCurrency } from '@/lib/utils'

const FROM = 'Chinna Viramam <tickets@chinnaviramam.in>'

const emailEnabled =
  !!process.env.RESEND_API_KEY && !process.env.RESEND_API_KEY.includes('placeholder')

// Lazy init — Resend throws at construction if key is missing/invalid
function getResend(): Resend {
  return new Resend(process.env.RESEND_API_KEY!)
}

export async function sendConfirmationEmail(
  booking: Booking,
  event: Event,
  qrDataUrl: string
): Promise<{ success: boolean; error?: string }> {
  if (!emailEnabled) {
    console.log('[Resend] Email skipped (no API key) — would send ticket to', booking.email)
    return { success: true }
  }
  try {
    const { error } = await getResend().emails.send({
      from: FROM,
      to: booking.email,
      subject: `Your ticket is confirmed — ${event.title}`,
      html: buildConfirmationHtml(booking, event, qrDataUrl),
    })
    if (error) return { success: false, error: error.message }
    return { success: true }
  } catch (e) {
    return { success: false, error: String(e) }
  }
}

export async function sendRejectionEmail(
  booking: Booking,
  event: Event,
  reason?: string
): Promise<{ success: boolean; error?: string }> {
  if (!emailEnabled) {
    console.log('[Resend] Email skipped (no API key) — would send rejection to', booking.email)
    return { success: true }
  }
  try {
    const { error } = await getResend().emails.send({
      from: FROM,
      to: booking.email,
      subject: `Booking update — ${event.title}`,
      html: buildRejectionHtml(booking, event, reason),
    })
    if (error) return { success: false, error: error.message }
    return { success: true }
  } catch (e) {
    return { success: false, error: String(e) }
  }
}

function buildConfirmationHtml(
  booking: Booking,
  event: Event,
  qrDataUrl: string
): string {
  return `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8" /><meta name="viewport" content="width=device-width" /></head>
<body style="margin:0;padding:0;background:#FAF6EF;font-family:Georgia,serif;">
  <div style="max-width:560px;margin:0 auto;padding:32px 16px;">
    <!-- Header -->
    <div style="text-align:center;padding-bottom:24px;border-bottom:1px solid #E5D9C3;">
      <p style="font-size:13px;letter-spacing:3px;color:#6B6456;text-transform:uppercase;margin:0 0 8px;">చిన్న విరామం</p>
      <h1 style="font-size:24px;color:#1C1C1C;margin:0;">Chinna Viramam</h1>
      <p style="color:#6B6456;font-size:13px;font-style:italic;margin:4px 0 0;">Pause. Feel. Connect.</p>
    </div>

    <!-- Confirmation message -->
    <div style="padding:32px 0 24px;text-align:center;">
      <h2 style="color:#C4622D;font-size:20px;margin:0 0 12px;">You're in! ✓</h2>
      <p style="color:#1C1C1C;font-size:16px;line-height:1.6;margin:0;">
        Hey ${booking.customer_name}, your ticket for <strong>${event.title}</strong> is confirmed.
        Show the QR code below at the venue entrance.
      </p>
    </div>

    <!-- Event details box -->
    <div style="background:#F0E8D8;border-radius:12px;padding:24px;margin-bottom:24px;">
      <table style="width:100%;border-collapse:collapse;">
        <tr>
          <td style="padding:6px 0;color:#6B6456;font-size:14px;width:40%;">Event</td>
          <td style="padding:6px 0;color:#1C1C1C;font-size:14px;font-weight:600;">${event.title}</td>
        </tr>
        <tr>
          <td style="padding:6px 0;color:#6B6456;font-size:14px;">Date</td>
          <td style="padding:6px 0;color:#1C1C1C;font-size:14px;">${formatEventDate(event.date)}</td>
        </tr>
        <tr>
          <td style="padding:6px 0;color:#6B6456;font-size:14px;">Time</td>
          <td style="padding:6px 0;color:#1C1C1C;font-size:14px;">${formatEventTime(event.time)}</td>
        </tr>
        <tr>
          <td style="padding:6px 0;color:#6B6456;font-size:14px;">Venue</td>
          <td style="padding:6px 0;color:#1C1C1C;font-size:14px;">${event.venue}</td>
        </tr>
        <tr>
          <td style="padding:6px 0;color:#6B6456;font-size:14px;">Tickets</td>
          <td style="padding:6px 0;color:#1C1C1C;font-size:14px;">${booking.num_tickets} × ${formatCurrency(event.price)}</td>
        </tr>
        <tr>
          <td style="padding:6px 0;color:#6B6456;font-size:14px;">Total Paid</td>
          <td style="padding:6px 0;color:#C4622D;font-size:14px;font-weight:700;">${formatCurrency(booking.amount)}</td>
        </tr>
      </table>
    </div>

    <!-- QR Code -->
    <div style="text-align:center;padding:24px;background:#fff;border-radius:12px;border:1px solid #E5D9C3;margin-bottom:24px;">
      <p style="color:#6B6456;font-size:13px;margin:0 0 16px;text-transform:uppercase;letter-spacing:1px;">Your Entry QR Code</p>
      <img src="${qrDataUrl}" alt="Entry QR Code" style="width:200px;height:200px;" />
      <p style="color:#9E9289;font-size:11px;margin:12px 0 0;">Booking ID: ${booking.id}</p>
    </div>

    <!-- Footer note -->
    <div style="text-align:center;padding-top:24px;border-top:1px solid #E5D9C3;">
      <p style="color:#6B6456;font-size:13px;line-height:1.6;margin:0 0 8px;">
        Please arrive 15 minutes before the session begins.
      </p>
      <p style="color:#9E9289;font-size:12px;margin:0;">
        Questions? Reach us on <a href="https://www.instagram.com/chinna_viramam" style="color:#C4622D;">Instagram</a>
      </p>
    </div>
  </div>
</body>
</html>`
}

function buildRejectionHtml(
  booking: Booking,
  event: Event,
  reason?: string
): string {
  return `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8" /><meta name="viewport" content="width=device-width" /></head>
<body style="margin:0;padding:0;background:#FAF6EF;font-family:Georgia,serif;">
  <div style="max-width:560px;margin:0 auto;padding:32px 16px;">
    <div style="text-align:center;padding-bottom:24px;border-bottom:1px solid #E5D9C3;">
      <p style="font-size:13px;letter-spacing:3px;color:#6B6456;text-transform:uppercase;margin:0 0 8px;">చిన్న విరామం</p>
      <h1 style="font-size:24px;color:#1C1C1C;margin:0;">Chinna Viramam</h1>
    </div>
    <div style="padding:32px 0 24px;">
      <h2 style="color:#1C1C1C;font-size:20px;margin:0 0 16px;">Booking Update</h2>
      <p style="color:#1C1C1C;font-size:16px;line-height:1.6;margin:0 0 16px;">
        Hi ${booking.customer_name}, unfortunately we couldn't verify your payment for
        <strong>${event.title}</strong> on ${formatEventDate(event.date)}.
      </p>
      ${reason ? `<div style="background:#F5EFE0;border-left:3px solid #C4622D;padding:12px 16px;border-radius:4px;margin-bottom:16px;">
        <p style="margin:0;color:#6B6456;font-size:14px;"><strong>Reason:</strong> ${reason}</p>
      </div>` : ''}
      <p style="color:#6B6456;font-size:15px;line-height:1.6;margin:0;">
        If you believe this is a mistake, please reach out to us on Instagram with your UTR reference
        <strong>${booking.utr_reference || 'N/A'}</strong> and we will resolve it promptly.
      </p>
    </div>
    <div style="text-align:center;padding-top:24px;border-top:1px solid #E5D9C3;">
      <a href="https://www.instagram.com/chinna_viramam" style="color:#C4622D;text-decoration:none;font-size:14px;">
        Contact us on Instagram →
      </a>
    </div>
  </div>
</body>
</html>`
}
