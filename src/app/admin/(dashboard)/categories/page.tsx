import { createAdminClient } from '@/lib/supabase/server'
import type { EventCategory } from '@/types'
import CategoriesManager from '@/components/admin/CategoriesManager'

export const revalidate = 0

export default async function CategoriesPage() {
  const supabase = createAdminClient()
  const { data: categories } = await supabase
    .from('event_categories')
    .select('*')
    .order('created_at', { ascending: true })

  return (
    <div className="pt-14 lg:pt-0 space-y-6">
      <div>
        <h1 className="font-serif text-2xl text-ink">Event Categories</h1>
        <p className="font-sans text-sm text-ink-muted">
          Manage event types shown in the public filter
        </p>
      </div>
      <div className="card p-6 sm:p-8">
        <CategoriesManager initialCategories={(categories as EventCategory[]) ?? []} />
      </div>
    </div>
  )
}
