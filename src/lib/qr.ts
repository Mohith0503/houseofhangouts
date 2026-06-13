import QRCode from 'qrcode'
import type { QRPayload } from '@/types'

export async function generateQRCode(payload: QRPayload): Promise<string> {
  const data = JSON.stringify(payload)
  // Returns a data URL (base64 PNG)
  return QRCode.toDataURL(data, {
    errorCorrectionLevel: 'H',
    width: 400,
    margin: 2,
    color: {
      dark: '#1C1C1C',
      light: '#FAF6EF',
    },
  })
}

export function parseQRPayload(raw: string): QRPayload | null {
  try {
    const parsed = JSON.parse(raw)
    if (parsed.bookingId && parsed.eventId && parsed.v === 1) {
      return parsed as QRPayload
    }
    return null
  } catch {
    return null
  }
}
