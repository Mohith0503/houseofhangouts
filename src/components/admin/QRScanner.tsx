'use client'

import { useState, useEffect, useRef } from 'react'
import { CheckCircle2, AlertTriangle, XCircle, Camera } from 'lucide-react'

type ScanResult =
  | { type: 'success'; customerName: string; numTickets: number; email: string }
  | { type: 'duplicate'; customerName: string; numTickets: number; checkedInAt: string }
  | { type: 'error'; message: string }

export default function QRScanner() {
  const [scanning, setScanning] = useState(false)
  const [result, setResult] = useState<ScanResult | null>(null)
  const [loading, setLoading] = useState(false)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const scannerRef = useRef<any>(null)
  const hasScanned = useRef(false)

  useEffect(() => {
    return () => {
      if (scannerRef.current) {
        scannerRef.current.clear().catch(() => {})
      }
    }
  }, [])

  async function startScanner() {
    setScanning(true)
    setResult(null)
    hasScanned.current = false

    const { Html5QrcodeScanner } = await import('html5-qrcode')
    const scanner = new Html5QrcodeScanner(
      'qr-reader',
      { fps: 10, qrbox: { width: 250, height: 250 } },
      false
    )
    scannerRef.current = scanner

    scanner.render(
      async (decodedText: string) => {
        if (hasScanned.current) return
        hasScanned.current = true

        setLoading(true)
        try {
          const res = await fetch('/api/checkin', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ qrData: decodedText }),
          })
          const json = await res.json()

          if (!res.ok) {
            setResult({ type: 'error', message: json.error ?? 'Unknown error' })
          } else if (json.warning === 'duplicate_scan') {
            setResult({
              type: 'duplicate',
              customerName: json.booking.customerName,
              numTickets: json.booking.numTickets,
              checkedInAt: json.booking.checkedInAt,
            })
          } else {
            setResult({
              type: 'success',
              customerName: json.booking.customerName,
              numTickets: json.booking.numTickets,
              email: json.booking.email,
            })
          }
        } catch {
          setResult({ type: 'error', message: 'Network error' })
        } finally {
          setLoading(false)
          scanner.clear().catch(() => {})
          setScanning(false)
        }
      },
      (error: string) => {
        // Ignore scan errors (just retrying)
        void error
      }
    )
  }

  function reset() {
    setResult(null)
    hasScanned.current = false
  }

  return (
    <div className="max-w-md mx-auto">
      {!scanning && !result && (
        <div className="card p-6 sm:p-8 text-center">
          <div className="w-16 h-16 bg-brand-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Camera size={28} className="text-brand" />
          </div>
          <h2 className="font-serif text-xl text-ink mb-2">Ready to scan</h2>
          <p className="font-sans text-sm text-ink-muted mb-6">
            Point the camera at the attendee&apos;s ticket QR code
          </p>
          <button onClick={startScanner} className="btn-primary">
            Start Camera
          </button>
        </div>
      )}

      {scanning && (
        <div className="card overflow-hidden">
          <div id="qr-reader" className="w-full" />
          {loading && (
            <div className="p-4 text-center">
              <span className="spinner w-6 h-6 inline-block" />
              <p className="font-sans text-sm text-ink-muted mt-2">Verifying ticket…</p>
            </div>
          )}
        </div>
      )}

      {result && (
        <div className="card p-8 text-center animate-slide-up">
          {result.type === 'success' && (
            <>
              <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 size={32} className="text-green-600" />
              </div>
              <h2 className="font-serif text-2xl text-ink mb-2">Checked In!</h2>
              <p className="font-sans text-base text-ink font-semibold mb-1">
                {result.customerName}
              </p>
              <p className="font-sans text-sm text-ink-muted mb-1">
                {result.numTickets} ticket{result.numTickets > 1 ? 's' : ''}
              </p>
              <p className="font-sans text-xs text-ink-muted mb-6">{result.email}</p>
            </>
          )}

          {result.type === 'duplicate' && (
            <>
              <div className="w-16 h-16 bg-amber-50 rounded-full flex items-center justify-center mx-auto mb-4">
                <AlertTriangle size={32} className="text-amber-500" />
              </div>
              <h2 className="font-serif text-xl text-ink mb-2">Already Scanned!</h2>
              <p className="font-sans text-sm text-ink font-semibold mb-1">
                {result.customerName}
              </p>
              <p className="font-sans text-sm text-ink-muted mb-1">
                {result.numTickets} ticket{result.numTickets > 1 ? 's' : ''}
              </p>
              <p className="font-sans text-xs text-red-500 mb-6">
                First scanned: {new Date(result.checkedInAt).toLocaleTimeString('en-IN')}
              </p>
            </>
          )}

          {result.type === 'error' && (
            <>
              <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4">
                <XCircle size={32} className="text-red-500" />
              </div>
              <h2 className="font-serif text-xl text-ink mb-2">Invalid Ticket</h2>
              <p className="font-sans text-sm text-red-600 mb-6">{result.message}</p>
            </>
          )}

          <div className="flex flex-col gap-2">
            <button onClick={startScanner} className="btn-primary">
              Scan Next
            </button>
            <button onClick={reset} className="btn-ghost">
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
