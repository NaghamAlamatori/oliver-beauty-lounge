# OLIVER BEAUTY LOUNGE — DEPLOYMENT & SECURITY GUIDE

## 1. Security Model & Limitations (No In-App Login)

By requirement, this internal system is operated by **one manager** and has **no in-app authentication, login screens, or user roles**.

### Critical Security Limitations
1. **Anyone who can reach the application URL can view and modify salon and client PII** (names, mobile numbers, emails, dates of birth, visit history, revenue).
2. **Frontend-only checks are not security.** Keeping `SUPABASE_SERVICE_ROLE_KEY` server-side prevents direct Supabase REST scraping, **but** Next.js pages and API routes themselves must NOT be exposed on the open public internet without a network/edge access barrier.

### Required Access Restrictions Before Entering Real Customer Data
Do **not** enter real customer data on an unprotected public URL. Place the deployment behind one of the following boundaries:
1. **Cloudflare Zero Trust / Cloudflare Access (Recommended Free/Low-Cost):** Put the custom domain behind Cloudflare Access requiring an email OTP / Google SSO for the single manager email before any request reaches the Next.js server.
2. **Private VPN / Tailscale / WireGuard:** Self-host or tunnel over Tailscale so only the manager's laptop, tablet, and phone on the tailnet can reach the app.
3. **Edge Basic Auth / Reverse Proxy Auth:** Enforce HTTP Basic Auth or IP allowlisting at the reverse proxy / CDN edge (never rely solely on client-side JS).

---

## 2. Hosting Provider Evaluation (Commercial Use on Free Tiers)

Requirement: *Evaluate deployment compatibility and choose a hosting provider whose free plan permits intended commercial business use.*

| Provider | Free Plan Commercial Use? | Next.js App Router + Server Actions Support | Notes |
|---|---|---|---|
| **Vercel Hobby** | **No** (Strictly non-commercial / personal use per Vercel Hobby terms) | Native | Requires Pro plan (\$20/mo) for commercial business operations. |
| **Cloudflare Workers / Pages (OpenNext)** | **Yes** (Commercial use permitted on Free plan) | Supported via `@opennextjs/cloudflare` | Generous free tier + pairs natively with Cloudflare Zero Trust Access! |
| **Render / Koyeb / Fly.io** | Varies (Render Free web services sleep after inactivity; Koyeb/Fly have free/low-cost tiers permitting commercial apps) | Native Node.js (`next start`) | Always-on commercial low-cost tiers (~$5/mo) or free tier with cold starts. |
| **Self-Hosted (VPS / Salon Mini-PC + Cloudflare Tunnel)** | **Yes** | Native Node.js (`next start`) | Zero hosting SaaS restrictions, full network isolation via Cloudflare Access / Tailscale. |

> **Recommendation:** For a zero-cost, commercially compliant, and private production setup:
> - **Database:** Supabase (Free tier permits commercial prototyping/small internal apps within plan limits).
> - **App Hosting:** **Cloudflare Workers/Pages (`@opennextjs/cloudflare`) + Cloudflare Access** OR a **private VPS / salon machine behind Cloudflare Tunnel + Cloudflare Access**. Verify exact current provider terms at deployment time.

---

## 3. Environment Variables

Never expose `SUPABASE_SERVICE_ROLE_KEY` with a `NEXT_PUBLIC_` prefix.

```env
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<sb_publishable_...>
SUPABASE_SERVICE_ROLE_KEY=<service_role_secret_server_only>
```

---

## 4. Backup & Data Export Strategy
1. **In-App Data Export:** Use the Reports CSV/Excel export and Settings full-backup JSON/CSV export regularly.
2. **PostgreSQL `pg_dump`:** Run scheduled `pg_dump` backups against the Supabase direct connection string and store encrypted archives off-site.
3. **Supabase Point-in-Time / Daily Backups:** Available on Supabase Pro; on Free tier, rely on automated `pg_dump` scripts + in-app exports.
