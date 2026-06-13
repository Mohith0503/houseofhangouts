# Chinna Viramam — Web App

Intimate live jam session booking platform. Customers book tickets, pay via UPI manually, and receive a QR-coded ticket via email after admin verification.

---

## Stack

- **Next.js 14** (App Router, TypeScript, Tailwind CSS)
- **Supabase** — PostgreSQL database, Auth, Storage (free tier)
- **Resend** — Transactional emails with QR tickets (free tier: 3k/month)
- **Vercel** — Hosting (free tier)

---

## Setup

### 1. Clone & install

```bash
git clone <repo-url>
cd chinna_viramam
npm install
```

### 2. Supabase project

1. Go to [supabase.com](https://supabase.com) and create a free project
2. In **SQL Editor**, run both migration files in order:
   - `supabase/migrations/001_initial_schema.sql`
   - `supabase/migrations/002_rls_policies.sql`
3. In **Storage**, create two **public** buckets:
   - `event-posters`
   - `payment-screenshots`
4. Copy your project URL and API keys from **Settings → API**

### 3. Environment variables

```bash
cp .env.example .env.local
```

| Variable | Where to find |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Settings → API → Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase → Settings → API → anon public |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase → Settings → API → service_role secret |
| `RESEND_API_KEY` | resend.com → API Keys |

### 4. Add the first admin user

In Supabase Dashboard → **Authentication → Users** → **Invite user** → enter admin email. Any authenticated Supabase user has admin access.

### 5. Run locally

```bash
npm run dev
```

- Public site: http://localhost:3000
- Admin panel: http://localhost:3000/admin

### 6. Configure UPI in Admin

Go to `/admin/settings` and enter your UPI ID + upload a QR code image.

---

## Vercel Deployment

1. Push to GitHub
2. Vercel → New Project → import repo
3. Add all 4 env variables under Environment Variables
4. Deploy

---

## Resend Email Setup

1. Sign up at [resend.com](https://resend.com)
2. Add and verify your domain under **Domains**
3. Update `FROM` in `src/lib/resend/index.ts` to your verified domain email

For testing without a domain, temporarily use `onboarding@resend.dev` as FROM.

---

## Booking Flow

```
Customer fills form + pays UPI → uploads screenshot + UTR
        ↓
Booking created "pending_verification" (tickets reserved atomically in DB)
        ↓
Admin reviews screenshot + UTR in /admin/bookings
        ↓
Admin confirms → QR ticket generated → confirmation email sent
        ↓
Customer shows QR at venue → admin scans at /admin/checkin
```

---

## Supabase Storage Bucket Policies

For `event-posters`: allow anon SELECT (public images).
For `payment-screenshots`: keep private (admin only via service role key).

In Supabase → Storage → select bucket → Policies → New Policy → For full customization:
- `event-posters`: anon can SELECT
- `payment-screenshots`: no public access

---

## Concurrent Booking Safety

Ticket reservation uses `create_booking()` PostgreSQL RPC with `SELECT FOR UPDATE`, serializing concurrent requests at the DB level to prevent overselling.

---

## Payment Gateway (Future)

Schema is gateway-ready. To add Razorpay/Cashfree later, add `payment_order_id` and `payment_gateway` columns to `bookings` and replace the manual UPI flow with a payment widget + webhook auto-confirm.
