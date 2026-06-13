'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { Upload, X, CheckCircle2 } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import type { AdminSettings } from '@/types'

export default function SettingsForm({ settings }: { settings: AdminSettings | null }) {
  const router = useRouter()
  const [formData, setFormData] = useState({
    upi_id: settings?.upi_id ?? '',
    refund_policy_text: settings?.refund_policy_text ?? '',
    contact_info: settings?.contact_info ?? '',
    instagram_url: settings?.instagram_url ?? '',
    whatsapp_community_url: settings?.whatsapp_community_url ?? '',
  })
  const [upiQrFile, setUpiQrFile] = useState<File | null>(null)
  const [upiQrPreview, setUpiQrPreview] = useState<string | null>(
    settings?.upi_qr_image_url ?? null
  )
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function handleUpiQrChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 2 * 1024 * 1024) { setError('QR image must be under 2 MB'); return }
    setUpiQrFile(file)
    setUpiQrPreview(URL.createObjectURL(file))
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError(null)

    const supabase = createClient()
    let upi_qr_image_url = settings?.upi_qr_image_url ?? null

    if (upiQrFile) {
      const ext = upiQrFile.type.split('/')[1] ?? 'png'
      const path = `upi-qr/${Date.now()}.${ext}`
      const bytes = await upiQrFile.arrayBuffer()
      const { error: uploadErr } = await supabase.storage
        .from('event-posters')
        .upload(path, bytes, { contentType: upiQrFile.type, upsert: true })

      if (uploadErr) {
        setError('Failed to upload QR image')
        setSaving(false)
        return
      }

      const { data: { publicUrl } } = supabase.storage.from('event-posters').getPublicUrl(path)
      upi_qr_image_url = publicUrl
    }

    const { error: updateErr } = await supabase
      .from('admin_settings')
      .update({ ...formData, upi_qr_image_url })
      .eq('id', 1)

    if (updateErr) {
      setError(updateErr.message)
      setSaving(false)
      return
    }

    setSaved(true)
    setSaving(false)
    setTimeout(() => setSaved(false), 3000)
    router.refresh()
  }

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-2xl">
      {/* UPI Settings */}
      <div>
        <p className="section-label mb-4">UPI Payment</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block font-sans text-sm font-medium text-ink mb-1.5">
              UPI ID
            </label>
            <input
              type="text"
              value={formData.upi_id}
              onChange={(e) => setFormData((f) => ({ ...f, upi_id: e.target.value }))}
              className="input-base font-mono"
              placeholder="yourname@upi"
            />
          </div>

          <div>
            <label className="block font-sans text-sm font-medium text-ink mb-1.5">
              UPI QR Code Image
            </label>
            {upiQrPreview ? (
              <div className="relative w-32 h-32">
                <div className="relative w-32 h-32 rounded-xl overflow-hidden border border-warm-stone bg-white">
                  <Image src={upiQrPreview} alt="UPI QR" fill className="object-contain p-2" />
                </div>
                <button
                  type="button"
                  onClick={() => { setUpiQrFile(null); setUpiQrPreview(null) }}
                  className="absolute -top-2 -right-2 w-6 h-6 bg-white rounded-full shadow border border-warm-stone flex items-center justify-center"
                >
                  <X size={12} />
                </button>
              </div>
            ) : (
              <label className="flex items-center gap-2 border-2 border-dashed border-warm-stone rounded-xl px-4 py-3 cursor-pointer hover:border-brand transition-colors w-fit">
                <Upload size={16} className="text-ink-faint" />
                <span className="font-sans text-sm text-ink-muted">Upload QR image</span>
                <input type="file" accept="image/*" className="sr-only" onChange={handleUpiQrChange} />
              </label>
            )}
          </div>
        </div>
      </div>

      {/* Links */}
      <div>
        <p className="section-label mb-4">Social Links</p>
        <div className="space-y-4">
          <div>
            <label className="block font-sans text-sm font-medium text-ink mb-1.5">
              Instagram URL
            </label>
            <input
              type="url"
              value={formData.instagram_url}
              onChange={(e) => setFormData((f) => ({ ...f, instagram_url: e.target.value }))}
              className="input-base"
              placeholder="https://www.instagram.com/chinna_viramam"
            />
          </div>
          <div>
            <label className="block font-sans text-sm font-medium text-ink mb-1.5">
              WhatsApp Community URL
            </label>
            <input
              type="url"
              value={formData.whatsapp_community_url}
              onChange={(e) =>
                setFormData((f) => ({ ...f, whatsapp_community_url: e.target.value }))
              }
              className="input-base"
              placeholder="https://chat.whatsapp.com/..."
            />
          </div>
          <div>
            <label className="block font-sans text-sm font-medium text-ink mb-1.5">
              Contact Info
            </label>
            <input
              type="text"
              value={formData.contact_info}
              onChange={(e) => setFormData((f) => ({ ...f, contact_info: e.target.value }))}
              className="input-base"
              placeholder="DM us on Instagram for any queries"
            />
          </div>
        </div>
      </div>

      {/* Refund policy */}
      <div>
        <p className="section-label mb-4">Refund Policy</p>
        <textarea
          value={formData.refund_policy_text}
          onChange={(e) => setFormData((f) => ({ ...f, refund_policy_text: e.target.value }))}
          className="input-base resize-none"
          rows={5}
          placeholder="Enter your refund policy…"
        />
      </div>

      {error && (
        <p className="font-sans text-sm text-red-600 bg-red-50 px-4 py-3 rounded-xl">{error}</p>
      )}

      <button
        type="submit"
        disabled={saving}
        className="btn-primary flex items-center gap-2"
      >
        {saving ? (
          <><span className="spinner w-4 h-4" />Saving…</>
        ) : saved ? (
          <><CheckCircle2 size={15} />Saved!</>
        ) : (
          'Save Settings'
        )}
      </button>
    </form>
  )
}
