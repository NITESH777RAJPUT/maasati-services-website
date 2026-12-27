# Maasati Services — Vercel Deployment & GoDaddy Launch Guide

**Confirmed Production Domain:** `https://www.maasati.com`  
**Root Domain (GoDaddy):** `maasati.com`  
**Final Production Sender (after Resend domain verification):** `Maasati Services <enquiry@maasati.com>`  
**Final Production Recipient:** `servicesmaasati@gmail.com`

> **Important:** Do **not** commit `.env` or `.env.local` to GitHub. `.gitignore` explicitly blocks `.env` and `.env.*` while allowing `.env.example`.

---

## Phase 1 — Push Standalone Repo to GitHub (Manual)

Run these commands inside `c:\Users\samsung\OneDrive\Desktop\landingmaasati` only when you are ready to push:

```powershell
git init
git add .
git status   # Confirm .env and .env.local DO NOT appear!
git commit -m "Initial Maasati Services corporate website"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

---

## Phase 2 — Initial Vercel Deployment (Safe Test Mode, Indexing Disabled)

1. Go to [vercel.com/new](https://vercel.com/new) and import the GitHub repository.
2. Confirm framework preset is **Next.js** (default build: `npm run build`, output: `.next`).
3. Add these **Environment Variables** in Vercel **Project Settings → Environment Variables** (keep test mode ON and indexing OFF):

   | Variable | Value (Initial Deployment) |
   | --- | --- |
   | `NEXT_PUBLIC_SITE_URL` | *(leave empty or omit while on temporary `*.vercel.app`)* |
   | `ALLOW_INDEXING` | `false` |
   | `ENQUIRY_TEST_MODE` | `true` |
   | `NEXT_PUBLIC_ENQUIRY_TEST_MODE` | `true` |
   | `ENQUIRY_TEST_EMAIL` | `<your-personal-testing-email>` |
   | `EMAIL_PROVIDER` | `resend` |
   | `RESEND_API_KEY` | *(copy from your local `.env.local` — never commit)* |
   | `EMAIL_FROM` | `Maasati Services <onboarding@resend.dev>` |
   | `ENQUIRY_TO_EMAIL` | `servicesmaasati@gmail.com` |
   | `AI_PROVIDER` | `gemini` *(or `openai` if configured)* |
   | `GEMINI_API_KEY` | *(optional — if omitted, Maasati AI runs in limited information mode)* |

4. Deploy and verify on the temporary `*.vercel.app` URL:
   - `GET /robots.txt` shows `Disallow: /` (safe: blocks indexing even when `VERCEL_ENV=production`)
   - `GET /sitemap.xml` is empty `<urlset>`
   - `GET /opengraph-image` renders the branded 1200×630 PNG with the official logo
   - `public/videos/hero-workforce.mp4` plays muted, looped, blurred behind the hero
   - Contact form and **Maasati AI** test enquiries go **only** to your testing email with `[TEST MODE]` prefix and banner

---

## Phase 3 — Connect GoDaddy Domain & Verify Resend (After Approval)

### A. Vercel Domain + GoDaddy DNS
1. In Vercel **Project Settings → Domains**, add `www.maasati.com` (primary) and `maasati.com` (redirect to `https://www.maasati.com`).
2. In **GoDaddy DNS Management** for `maasati.com`, add the exact `A` and `CNAME` records shown by Vercel:
   - Typically: `A` record `@` → `76.76.21.21`
   - `CNAME` record `www` → `cname.vercel-dns.com`
3. Wait for SSL certificate provisioning and confirm `https://www.maasati.com` loads over HTTPS.

### B. Resend Domain Verification for `enquiry@maasati.com`
1. Go to [resend.com/domains](https://resend.com/domains) → **Add Domain** → enter `maasati.com`.
2. Add the DNS records provided by Resend (`SPF`/`DKIM` TXT/MX records) inside GoDaddy DNS.
3. Click **Verify DNS Records** in Resend and wait until status shows **Verified**.

---

## Phase 4 — Final Production Launch Flip (Only After Explicit Approval)

Update these Environment Variables in Vercel **Production** and redeploy:

| Variable | Final Production Value |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | `https://www.maasati.com` |
| `ALLOW_INDEXING` | `true` |
| `ENQUIRY_TEST_MODE` | `false` |
| `NEXT_PUBLIC_ENQUIRY_TEST_MODE` | `false` |
| `EMAIL_FROM` | `Maasati Services <enquiry@maasati.com>` |
| `ENQUIRY_TO_EMAIL` | `servicesmaasati@gmail.com` |
| `ALLOWED_ORIGINS` | `https://www.maasati.com,https://maasati.com` |
| `GOOGLE_SITE_VERIFICATION` | *(paste token from Search Console HTML tag method)* |

After redeployment:
- **`[TEST MODE]` subject prefix and yellow test banner disappear automatically** (controlled by `testMode` in `src/lib/email-provider.ts`).
- `GET https://www.maasati.com/robots.txt` allows `/` and disallows `/api/`, referencing `https://www.maasati.com/sitemap.xml`.
- `GET https://www.maasati.com/sitemap.xml` lists `https://www.maasati.com/`.
- Verify property in [Google Search Console](https://search.google.com/search-console) and submit `https://www.maasati.com/sitemap.xml`.
