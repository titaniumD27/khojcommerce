# KHOJ Clothing — Complete Ecommerce System (Phase 2)

One unified Next.js application: premium storefront + custom backend + protected admin dashboard,
sharing a single PostgreSQL database via Prisma. No Medusa. **Cash on Delivery only** for this phase.

Brand: burgundy `#4B0A14` / `#800020`, beige `#F7E7CE`. Currency BDT (৳), Bangladesh only.

## Quick start

Requires Node.js ≥ 20.9 (22 LTS recommended) and PostgreSQL 16.

```bash
npm install
cp .env.example .env.local   # then edit values below
npx prisma migrate deploy    # create tables
npm run db:seed              # admin user, demo products, settings, promo code
npm run dev                  # http://localhost:3000
```

Storefront: http://localhost:3000 · Admin: http://localhost:3000/admin

Production:

```bash
npm run build
npm start
```

## Environment (`.env.local`)

| Variable | Required | Notes |
|---|---|---|
| `DATABASE_URL` | Yes | e.g. `postgresql://postgres:password@localhost:5432/khoj?schema=public` |
| `SESSION_SECRET` | Yes | Min 32 chars. Generate: `openssl rand -hex 32` |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` / `ADMIN_NAME` | Seed only | Used by `npm run db:seed` to create the first admin. Change before production. |
| `RESEND_API_KEY` + `EMAIL_FROM` | Optional | Transactional email. Without it, orders still save and email is skipped (logged). |
| `ADMIN_NOTIFY_EMAIL` | Optional | Receives new-order emails. The Admin → Settings email takes priority. |
| `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET`, `R2_PUBLIC_URL` | Optional | Cloudflare R2 image uploads. Without it, paste any public image URL in the product form. |
| `NEXT_PUBLIC_BASE_URL` | Production | Your real domain for sitemap/robots. |

Database commands: `npm run db:migrate` (dev migrations), `npm run db:seed`, `npm run db:studio`.

## Admin login

Created by the seed from `ADMIN_*` env vars — there is **no public registration**.
Sessions are server-side (DB-backed) with an HttpOnly, Secure, SameSite JWT cookie,
login rate-limiting, and audit logging of admin actions. All `/admin/*` pages and
`/api/admin/*` endpoints require a valid session.

## What works end-to-end (verified)

- **Storefront** — original KHOJ identity preserved: entry intro, hero videos, READY TO WEAR,
  Winter Drop poster, bestsellers, product cards, burgundy footer. Original-style full-screen
  mobile menu (cream panel, staggered serif links, scroll lock, Escape) + premium instant search
  with thumbnails, prices, keyboard navigation.
- **Checkout (4 inputs only)** — name, Bangladesh mobile (`01XXXXXXXXX`), single delivery address,
  optional note. Inside/Outside Dhaka charges come from Admin → Settings. COD only.
  Prices, discounts, promo codes and stock are **recalculated on the server**; idempotency keys
  prevent duplicate orders; stock is deducted atomically in a DB transaction.
- **Admin** — Dashboard (real sales/profit/stock metrics, 14-day chart, recent orders),
  Products (variants size×color with own price/stock/cost, images via R2 upload or URL,
  product discounts, promo codes), Categories, Inventory (adjustments + full movement history),
  Orders (fulfilment workflow, separate COD payment tracking, cancellation restores stock
  exactly once, returns/exchanges with sellable/damaged inspection), Customers (matched by
  normalized phone), Expenses (operating vs inventory costs kept separate to avoid
  double-counting), Reports & Profit/Loss (daily/monthly/custom, Asia/Dhaka) with CSV/Excel export,
  Settings (delivery charges, free-delivery threshold, low-stock threshold, notification email).
- **Email** — new-order notification sent after the DB commit via Resend; failure never cancels an order.

Profit logic: Net Sales = eligible revenue − discounts − returned orders ·
Gross Profit = Net Sales − COGS · Operating Profit = Gross Profit − Operating Expenses.
Inventory purchases flow through product cost/COGS and are shown separately in reports.

## Architecture

```
src/
  app/                  storefront routes + /admin + /api (orders, search, promo, settings, admin/*)
  components/           layout/ (Nav, Footer) · products/ · storefront/ · admin/ (shell, forms, ui)
  lib/
    db/                 Prisma singleton + DB-backed catalogue/settings services
    auth/               session (jose JWT + DB sessions), security (rate limit), audit helpers
    orders/             transactional order creation (server pricing, stock, idempotency)
    finance/            Dhaka-timezone reporting + profit/loss
    admin/              server actions (all guarded + audited)
    email/              Resend order notifications
    cart/               cart context (live settings + server-validated promos)
  services/             storefront data layer (DB-first, mock fallback if DB unavailable)
prisma/                 schema + migration + seed (10 demo products, 80 variants, KHOJ10 promo)
```

## Security notes

Passwords hashed with bcrypt; cookies HttpOnly/Secure/SameSite; server actions re-check
authorization; Zod validation on APIs; rate limiting on login/orders; audit log table records
admin mutations; image uploads validated (JPG/PNG/WebP/AVIF, ≤8 MB) to R2 only — never local disk.
No Meta Pixel in this phase; order IDs/totals are stored in a future-ready shape.

## Limitations (honest)

- The storefront falls back to demo catalogue data if the database is unreachable, so pages still
  render in dev — but checkout/orders require PostgreSQL.
- Image uploads need R2 env vars; otherwise paste public URLs (demo seed uses Unsplash images).
- Email needs a Resend key + verified domain for real delivery.
- Run your own PostgreSQL backups (e.g. `pg_dump` cron) — not included in the app.

## Verified before packaging

`npm run typecheck` ✓ · `npm run lint` ✓ · `npm run build` ✓ · live workflow tests:
admin login/protection, product search, COD order placement with promo + free-delivery rules,
duplicate-order idempotency, overstock rejection, concurrent last-unit race (exactly one wins),
cancellation stock restoration (exactly once), CSV/XLSX report exports.
