import { createAdminClient } from '@/lib/supabase/server'
import type { AdminSettings } from '@/types'
import SettingsForm from './SettingsForm'

export const revalidate = 0

export default async function AdminSettingsPage() {
  const supabase = createAdminClient()
  const { data: settings } = await supabase.from('admin_settings').select('*').single()

  return (
    <div className="pt-14 lg:pt-0 space-y-6">
      <div>
        <h1 className="font-serif text-2xl text-ink">Settings</h1>
        <p className="font-sans text-sm text-ink-muted">Configure UPI, links, and policies</p>
      </div>
      <div className="card p-6 sm:p-8">
        <SettingsForm settings={settings as AdminSettings | null} />
      </div>
    </div>
  )
}
