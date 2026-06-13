# Chinna Viramam — Pending Tasks

## 🔴 Must-do before going live

- [ ] **Resend API key** — add to Vercel env vars so ticket emails actually send
  ```
  vercel env add RESEND_API_KEY
  ```
  Get key from resend.com → API Keys. Use `re_...` key.

- [ ] **UPI setup** — go to `/admin/settings` and fill in:
  - UPI ID (e.g. `chinnaviramam@ybl`)
  - UPI QR code image (screenshot from PhonePe/GPay)

- [ ] **Update `NEXT_PUBLIC_APP_URL`** in Vercel env vars once custom domain is set
  ```
  vercel env add NEXT_PUBLIC_APP_URL
  # value: https://chinnaviramam.in
  ```

---

## 🟡 Nice to have

- [ ] **Custom domain** — chinnaviramam.in (~₹500/yr on Namecheap or Hostinger)
  - Buy domain → point nameservers to Vercel → add in Vercel project → SSL auto-provisioned

- [ ] **Event posters** — upload real poster images via `/admin/events/[id]` for each event
  - Currently shows Telugu placeholder text instead of a poster

- [ ] **Verify Resend sender domain** — `tickets@chinnaviramam.in` needs DNS records in Resend dashboard
  - Until verified, emails send from Resend's shared domain (may land in spam)

- [ ] **WhatsApp community link** — add in `/admin/settings` if you have one
  - Shows up in footer and booking confirmation page

---

## 🟢 Already done

- [x] Full Next.js 14 app — public site + admin dashboard
- [x] Supabase schema, RLS, seed data (3 Hyderabad sample events)
- [x] Admin auth working (`admin@chinnaviramam.in` / `admin123`)
- [x] Manual UPI booking flow (screenshot + UTR → admin verify → QR ticket)
- [x] QR code generation + check-in scanner
- [x] Mobile optimised (all screen sizes)
- [x] Deployed on Vercel → chinna-viramam.vercel.app
- [x] GitHub repo → github.com/mdhathrish/chinna-viramam

---

## 📝 Notes

- **Supabase project ID:** `yacyzmphuehtdegvtmwc`
- **Admin URL:** https://chinna-viramam.vercel.app/admin/login
- **GoTrue gotcha:** if you ever recreate the admin user via raw SQL, set `confirmation_token = ''` (not NULL) — NULL causes a 500 login error
