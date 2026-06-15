'use client'

import { useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import type { EventCategory } from '@/types'

export default function CategoriesManager({ initialCategories }: { initialCategories: EventCategory[] }) {
  const [categories, setCategories] = useState(initialCategories)
  const [newName, setNewName] = useState('')
  const [adding, setAdding] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    if (!newName.trim()) return
    setAdding(true)
    setError(null)
    const supabase = createClient()
    const { data, error: err } = await supabase
      .from('event_categories')
      .insert({ name: newName.trim() })
      .select()
      .single()
    if (err || !data) {
      setError(err?.message ?? 'Failed to add category')
    } else {
      setCategories((prev) => [...prev, data as EventCategory])
      setNewName('')
    }
    setAdding(false)
  }

  async function handleDelete(id: string) {
    const supabase = createClient()
    const { error: err } = await supabase.from('event_categories').delete().eq('id', id)
    if (!err) {
      setCategories((prev) => prev.filter((c) => c.id !== id))
    }
  }

  return (
    <div className="space-y-6 max-w-md">
      <form onSubmit={handleAdd} className="flex gap-3">
        <input
          type="text"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          className="input-base flex-1"
          placeholder="e.g. Birthday Party"
          maxLength={60}
        />
        <button
          type="submit"
          disabled={adding || !newName.trim()}
          className="btn-primary flex items-center gap-2 whitespace-nowrap"
        >
          <Plus size={15} />
          Add
        </button>
      </form>

      {error && <p className="font-sans text-sm text-red-400">{error}</p>}

      {categories.length === 0 ? (
        <p className="font-sans text-sm text-ink-muted py-6 text-center border border-dashed border-warm-stone rounded-xl">
          No categories yet. Add one above.
        </p>
      ) : (
        <ul className="divide-y divide-warm-stone">
          {categories.map((cat) => (
            <li key={cat.id} className="flex items-center justify-between py-3">
              <span className="font-sans text-sm text-ink">{cat.name}</span>
              <button
                onClick={() => handleDelete(cat.id)}
                className="text-ink-muted hover:text-red-400 transition-colors p-1"
                aria-label={`Delete ${cat.name}`}
              >
                <Trash2 size={15} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
