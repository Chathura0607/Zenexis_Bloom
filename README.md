# Zenexis Bloom — Stationery & Creative Studio

A full-featured Sri Lankan bookshop & creative print studio built with Next.js 15, React 19, Tailwind CSS v4, jsPDF, IndexedDB, and **Neon Postgres** backend licensing.

## Device ID Activation & Admin System

- Customers open the studio and receive a persistent **Device ID** (`ZB-<32 hex>`).
- They send the Device ID via WhatsApp and receive an **Ed25519 cryptographically signed** activation code bound to that exact device.
- Paid customers, activations, revocations, device transfers, expiry dates, and audit logs are managed through the protected **`/admin`** dashboard.
- Optional **Try Free Demo** mode can be toggled on/off from **`/admin` → App Settings**.

## Required Environment Variables (Vercel)

- `DATABASE_URL` — Auto-provisioned by **Neon Postgres** (Vercel Marketplace)
- `LICENSE_SIGNING_PRIVATE_KEY` — Base64 PKCS8 DER Ed25519 private key (server-only)
- `LICENSE_SIGNING_PUBLIC_KEY` — Base64 SPKI DER Ed25519 public key
- `ADMIN_USERNAME` — Admin login username (default: `admin`)
- `ADMIN_PASSWORD` — Admin login password
- `ADMIN_SESSION_SECRET` — Random 32+ char secret for signing HttpOnly session cookies

Database tables (`licenses`, `activation_logs`, `app_settings`) are created automatically on first API request.

## Development

```bash
npm install
npm run dev
```

## Deploy to Vercel

1. Connect **Neon Postgres** in Vercel Storage (auto-adds `DATABASE_URL`).
2. Add the environment variables listed above in **Project Settings → Environment Variables**.
3. Push to `main` to deploy automatically.
