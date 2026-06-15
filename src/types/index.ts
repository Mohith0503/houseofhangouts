export type EventStatus = 'upcoming' | 'sold_out' | 'past' | 'cancelled'
export type BookingStatus = 'pending_verification' | 'confirmed' | 'rejected'

export interface EventCategory {
  id: string
  name: string
  created_at: string
}

export interface Event {
  id: string
  title: string
  description: string | null
  date: string        // ISO date: YYYY-MM-DD
  time: string        // HH:MM:SS
  venue: string
  capacity: number
  tickets_sold: number
  price: number
  status: EventStatus
  poster_image_url: string | null
  video_embed_url: string | null
  category_id: string | null
  category?: EventCategory
  created_at: string
  updated_at: string
}

export interface Booking {
  id: string
  event_id: string
  customer_name: string
  phone: string
  email: string
  num_tickets: number
  amount: number
  payment_screenshot_url: string | null
  utr_reference: string | null
  status: BookingStatus
  rejection_reason: string | null
  qr_code_data: string | null
  qr_code_url: string | null
  checked_in: boolean
  checked_in_at: string | null
  is_manual_entry: boolean
  created_at: string
  // joined
  events?: Event
}

export interface AdminSettings {
  id: number
  upi_id: string
  upi_qr_image_url: string | null
  refund_policy_text: string
  contact_info: string | null
  instagram_url: string | null
  whatsapp_community_url: string | null
  updated_at: string
}

export interface QRPayload {
  bookingId: string
  eventId: string
  customerName: string
  numTickets: number
  v: 1
}

export interface BookingFormData {
  customer_name: string
  phone: string
  email: string
  num_tickets: number
  payment_screenshot: File
  utr_reference: string
}

export interface EventFormData {
  title: string
  description: string
  date: string
  time: string
  venue: string
  capacity: number
  price: number
  status: EventStatus
  video_embed_url: string
  category_id: string | null
  poster_image?: File
}

export interface ManualBookingFormData {
  customer_name: string
  phone: string
  email: string
  num_tickets: number
  amount: number
  notes?: string
}
