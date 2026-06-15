import EventForm from '@/components/admin/EventForm'
import { createAdminClient } from '@/lib/supabase/server'
import type { EventCategory } from '@/types'

export default async function NewEventPage() {
  const supabase = createAdminClient()
  const { data: categories } = await supabase
    .from('event_categories')
    .select('*')
    .order('created_at', { ascending: true })

  return (
    <div className="pt-14 lg:pt-0 space-y-6">
      <div>
        <h1 className="font-serif text-2xl text-ink">New Event</h1>
        <p className="font-sans text-sm text-ink-muted">Create a new event</p>
      </div>
      <div className="card p-6 sm:p-8">
        <EventForm mode="create" categories={(categories as EventCategory[]) ?? []} />
      </div>
    </div>
  )
}
