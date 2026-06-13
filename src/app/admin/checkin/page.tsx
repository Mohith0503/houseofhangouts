import QRScanner from '@/components/admin/QRScanner'

export default function CheckinPage() {
  return (
    <div className="pt-14 lg:pt-0 space-y-6">
      <div>
        <h1 className="font-serif text-2xl text-ink">QR Check-In</h1>
        <p className="font-sans text-sm text-ink-muted">
          Scan attendee tickets at the venue entrance
        </p>
      </div>
      <QRScanner />
    </div>
  )
}
