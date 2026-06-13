-- Chinna Viramam — Seed Data
-- Run AFTER migrations. Creates admin user + sample Hyderabad events.
-- ⚠️  All token columns must be '' (not NULL) — GoTrue v2.189+ requires non-null strings.

-- ─── ADMIN USER ───────────────────────────────────────────────────────────────
INSERT INTO auth.users (
  id,
  instance_id,
  email,
  encrypted_password,
  email_confirmed_at,
  raw_app_meta_data,
  raw_user_meta_data,
  aud,
  role,
  -- GoTrue v2.189+ scans these as strings; NULL causes a 500 error
  confirmation_token,
  recovery_token,
  email_change_token_new,
  email_change,
  created_at,
  updated_at
)
VALUES (
  gen_random_uuid(),
  '00000000-0000-0000-0000-000000000000',
  'admin@chinnaviramam.in',
  crypt('admin123', gen_salt('bf')),
  NOW(),
  '{"provider":"email","providers":["email"]}',
  '{"role":"admin"}',
  'authenticated',
  'authenticated',
  '', '', '', '',
  NOW(), NOW()
)
ON CONFLICT (email) DO NOTHING;

-- ─── ADMIN SETTINGS ───────────────────────────────────────────────────────────
INSERT INTO admin_settings (id, upi_id, upi_qr_image_url, refund_policy)
VALUES (
  1,
  'chinnaviramam@ybl',
  NULL,
  'Tickets are non-refundable. In case of event cancellation, full refund will be processed within 5–7 business days to the original payment source.'
)
ON CONFLICT (id) DO UPDATE SET
  upi_id = EXCLUDED.upi_id,
  refund_policy = EXCLUDED.refund_policy;

-- ─── SAMPLE EVENTS (Hyderabad) ────────────────────────────────────────────────
INSERT INTO events (title, description, date, time, venue, capacity, price, status)
VALUES
(
  'Monsoon Sessions Vol. 1',
  'An intimate evening of Carnatic jazz fusion with Hyderabad''s finest young musicians. Expect soulful ragas meeting improvised jazz, all in a cosy 40-seat setting.',
  CURRENT_DATE + INTERVAL '14 days',
  '19:30',
  'The Hole in the Wall Café, Banjara Hills, Hyderabad',
  40,
  499.00,
  'upcoming'
),
(
  'Strings & Stories',
  'An acoustic storytelling session featuring original Telugu and Hindi compositions by singer-songwriter duo Arjun & Priya. Bring your chai.',
  CURRENT_DATE + INTERVAL '28 days',
  '18:00',
  'Lamakaan, Road No. 2, Banjara Hills, Hyderabad',
  60,
  299.00,
  'upcoming'
),
(
  'The Late Night Jam',
  'No setlist. No stage fright. Just musicians and their instruments after midnight. An open-format late-night session for the true music lover.',
  CURRENT_DATE + INTERVAL '45 days',
  '21:00',
  'Kaffeine, Film Nagar, Hyderabad',
  35,
  399.00,
  'upcoming'
);
