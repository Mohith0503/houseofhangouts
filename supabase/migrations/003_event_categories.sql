-- Event categories for filtering
CREATE TABLE IF NOT EXISTS event_categories (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  name text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Link events to categories (nullable)
ALTER TABLE events ADD COLUMN IF NOT EXISTS category_id uuid REFERENCES event_categories(id) ON DELETE SET NULL;

-- RLS
ALTER TABLE event_categories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "public_read_categories"
  ON event_categories FOR SELECT
  USING (true);

CREATE POLICY "admin_manage_categories"
  ON event_categories FOR ALL
  USING (auth.role() = 'authenticated');

-- Seed default categories
INSERT INTO event_categories (name) VALUES
  ('Jam Session'),
  ('Birthday Party'),
  ('Family Gathering'),
  ('Corporate Event'),
  ('Private Party'),
  ('Anniversary'),
  ('Baby Shower');
