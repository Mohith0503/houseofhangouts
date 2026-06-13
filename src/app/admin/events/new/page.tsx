import EventForm from '@/components/admin/EventForm'

export default function NewEventPage() {
  return (
    <div className="pt-14 lg:pt-0 space-y-6">
      <div>
        <h1 className="font-serif text-2xl text-ink">New Event</h1>
        <p className="font-sans text-sm text-ink-muted">Create a new jam session</p>
      </div>
      <div className="card p-6 sm:p-8">
        <EventForm mode="create" />
      </div>
    </div>
  )
}
