# StatementPulse — Production Readiness & Launch Blueprint

This document consolidates everything needed to take **StatementPulse** from the current V2 prototype (`App.jsx`) to a production-ready web + Android APK release:

1. Production readiness considerations & security/privacy guardrails
2. Required code & architecture changes (including every hardcoded value to remove)
3. API registration & integration steps (optional vs. required)
4. Database schema, auth & session persistence (Guest vs. Saved Account)
5. Android APK build, signing & distribution/sharing checklist

---

## 1. Production Readiness Considerations

### Privacy, Compliance & Data Minimization (India Context)
* **Local-first PDF parsing:** Parse bank statement PDFs on-device (`pdfjs-dist`) whenever possible. Do **not** persist raw PDF files in cloud object storage unless explicitly opted in with encryption and retention TTLs.
* **Data deletion & export:** Provide one-click **Delete Account & All Ledger Data** and **Export JSON/CSV** to align with DPDP-style privacy expectations.
* **Financial disclaimers:** Clearly mark credit card net-value scores as **estimates** subject to issuer eligibility, CIBIL checks, T&Cs, and monthly caps—never guarantee approval.

### Reliability & Edge Cases
* **Password-protected PDFs:** Indian bank statements (HDFC, ICICI, SBI, Axis, Kotak) are frequently PDF-password protected (e.g., DOB/PAN). Support an in-memory password prompt that is never logged or persisted.
* **Multi-bank & OCR fallback:** Add parsers/templates per bank layout and handle scanned/image PDFs gracefully.
* **Idempotent ingestion:** Keep `dedupeKey` + unique DB constraints so re-uploading the same statement never duplicates salary credits or spends.
* **Error boundaries & telemetry:** Capture runtime errors and parse-failure reasons (without logging PII, account numbers, or raw narrations).

---

## 2. Required Code Changes & Hardcoded Values to Remove

Audit `App.jsx` and remove/externalize all prototype shortcuts before release:

| Current Prototype / Hardcoded Item | Where It Lives | Production Replacement |
| :--- | :--- | :--- |
| Sandbox test ID `'111'` & OTP `'1234'` / `'9999'` | `OnboardingFlow` | Gate behind `import.meta.env.DEV` or remove completely; use real Auth/OTP backend. |
| Simulated PDF rows (`parsePdfStatementRows`) | `parsePdfStatementRows()` | Replace with real client-side `pdfjs-dist` text extraction + bank-specific parsers (or backend worker if server-parsed). |
| Hardcoded opening balance `54200` | `INITIAL_OPENING_BALANCE` | Extract from the PDF header/summary row; fallback to user-entered opening balance. |
| Sample seed ledger (`INITIAL_TRANSACTIONS`) | `INITIAL_TRANSACTIONS` | Only load for an explicit **"Try Demo Data"** button; new users start empty. |
| Synthetic 68-card generator (`buildProductionCardCatalog`) | `buildProductionCardCatalog()` | Replace with a versioned, schema-validated card catalog JSON/DB feed + `effective_from` / `expires_at` dates. |
| Hardcoded `emergencyBuffer = 25000` & `0.037` yield | `StatementPulseApp` | Move to configurable user/app settings (`VITE_DEFAULT_BUFFER_INR`, `VITE_SWEEP_RATE_EST`). |
| Static mock SMS default text & `2026-12-22` date | `smsText`, `parseSmsAlertText()` | Empty textarea by default; parse actual transaction date from SMS or use current/statement date. |
| Hardcoded `Rahul` & `+91` / `hdfc-dec-2026-statement.pdf` | State defaults | Initialize from authenticated user profile / file picker metadata. |
| Hardcoded `•••• 4829` card visual | Card Spotlight | Render clean network/issuer branding without fake last-4 digits. |
| Client-only `localStorage` account map | `STORAGE_KEY_ACCOUNTS` | Replace with authenticated backend API + Row-Level Security (for saved accounts); keep Guest strictly in memory. |

### Additional Engineering Changes
* **Environment configuration:** Move all endpoints, feature flags, and public keys into `.env` (`VITE_*` for client, server-only secrets in backend vault).
* **Input & file validation:** Enforce PDF MIME/magic-byte checks, max file size limits, and sanitize SMS/CSV imports.
* **Catalog governance:** Add a `last_verified_at` timestamp on every credit card rule so stale cashback rates are flagged.

---

## 3. APIs Required: Registration & Integration Steps

You do **not** need external banking/Account Aggregator APIs for MVP PDF analysis. Below are the only external services you may integrate:

### A. Authentication & OTP (Required for Multi-Device Saved Accounts)
* **Option 1 — Email / Magic OTP (Recommended MVP, Free Tier):**
  1. Register a project in **Supabase Auth**, **Firebase Auth**, or **Clerk** (or self-host).
  2. Configure SMTP/transactional email provider (e.g., Resend/Postmark/SendGrid) for 6-digit OTPs.
  3. Enforce 60s resend cooldown, 5-minute TTL, and rate limiting.
* **Option 2 — SMS / Phone OTP (Scale Phase — DLT & Cost Overhead):**
  1. Complete India **DLT** entity/header/template registration (if using Indian SMS routes) or enable **Firebase Phone Auth** / Twilio Verify.
  2. Add server-side verification endpoints; never verify OTP in client React code.
* **Option 3 — Google Sign-In (Optional):**
  1. Create OAuth 2.0 Web + Android (SHA-1 package signing fingerprint) credentials in Google Cloud Console.
  2. Link Google identity to the same `user_id` so users don't create duplicate accounts.

### B. Card Catalog Sync API (Recommended, Low Cost)
1. Host a static CDN JSON (e.g., Cloudflare R2 / GitHub Releases / S3 + CloudFront) or Supabase table `card_catalog`.
2. Fetch with `ETag` / `If-None-Match` caching and validate against a Zod/JSON schema before updating state.
3. Keep the last-known-good catalog cached locally for offline APK usage.

### C. Crash & Analytics Telemetry (Optional)
1. Register a project in **Sentry** (errors) and **PostHog** (product funnels).
2. Scrub PII (phone numbers, account numbers, raw PDF narrations) in `beforeSend`.

---

## 4. Database, Auth & Session Persistence Design

### Entry Modes & Data Lifecycle
* **Guest Mode (Ephemeral):**
  * Lives only in React memory (or cleared on `pagehide`/logout).
  * Zero writes to `localStorage`, IndexedDB, or backend DB.
  * Optional **"Save to Account"** flow migrates normalized rows only after explicit user confirmation.
* **Authenticated Account (Persisted):**
  * Stores **profile**, **normalized ledger rows**, **merchant category rules**, and **monthly balance snapshots**.
  * Never stores bank passwords; raw PDFs are discarded after parsing unless user explicitly enables encrypted vault storage.

### Recommended Postgres / Supabase Schema (SQL)

```sql
-- 1. User profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  phone_e164 text unique,
  reminder_day smallint not null default 5 check (reminder_day between 1 and 28),
  monthly_income_override numeric(12,2),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Monthly statement snapshots (opening / closing / lowest balance)
create table if not exists public.statement_cycles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  cycle_month date not null, -- e.g. 2026-12-01
  bank_name text,
  opening_balance numeric(14,2) not null,
  closing_balance numeric(14,2) not null,
  lowest_balance numeric(14,2),
  lowest_balance_date date,
  source_file_hash text,
  created_at timestamptz not null default now(),
  unique (user_id, cycle_month, source_file_hash)
);

-- 3. Normalized ledger entries (deduplicated)
create table if not exists public.ledger_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  txn_date date not null,
  txn_time text,
  narration_hash text not null,
  merchant_label text not null,
  amount numeric(14,2) not null check (amount >= 0),
  entry_type text not null check (entry_type in ('CREDIT', 'DEBIT')),
  txn_kind text not null check (txn_kind in ('INCOME','REFUND','P2P_IN','SPEND','RENT','P2P','TRANSFER','FEE')),
  category text not null,
  reported_balance numeric(14,2),
  source text not null default 'PDF',
  user_override boolean not null default false,
  dedupe_key text not null,
  created_at timestamptz not null default now(),
  unique (user_id, dedupe_key)
);

-- 4. Persistent merchant -> category rules
create table if not exists public.merchant_rules (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  pattern text not null,
  category text not null,
  created_at timestamptz not null default now(),
  unique (user_id, pattern)
);

-- 5. Versioned credit card catalog (public read)
create table if not exists public.card_catalog (
  id text primary key,
  name text not null,
  issuer text not null,
  network text not null,
  annual_fee integer not null default 0,
  fee_waiver_spend integer not null default 0,
  min_monthly_income integer not null default 0,
  monthly_cap integer not null default 999999,
  rates jsonb not null,
  highlights text not null,
  verified_at date not null,
  is_active boolean not null default true
);

-- Enable Row-Level Security on user tables
alter table public.profiles enable row level security;
alter table public.statement_cycles enable row level security;
alter table public.ledger_entries enable row level security;
alter table public.merchant_rules enable row level security;

create policy "profiles_owner" on public.profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

create policy "cycles_owner" on public.statement_cycles
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "ledger_owner" on public.ledger_entries
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "rules_owner" on public.merchant_rules
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
```

---

## 5. Android APK Build, Signing & Sharing Checklist

### Build Signed Release APK / AAB (Capacitor + Vite)
1. Set production env vars and verify `npm run build` produces a clean `dist/`.
2. Sync web assets: `npx cap sync android`.
3. In Android Studio:
   * **Build -> Generate Signed Bundle / APK** -> choose **APK** (for direct sideloading) or **Android App Bundle (AAB)** (for Google Play).
   * Create and back up a **JKS/Keystore** file + passwords outside Git (never commit keystores).
   * Enable R8/ProGuard shrinking and test release build (not just debug).
4. Verify Android permissions: no unnecessary `READ_SMS` or contact permissions (keeps Play Store review clean).

### How to Share the APK Safely
* **Direct testers (small group):** Upload the signed `app-release.apk` to a controlled distribution link (e.g., GitHub Releases private/internal, Firebase App Distribution, or Google Drive with restricted access) along with the **SHA-256 checksum** so testers can verify integrity.
* **Play Store (public):** Upload the signed `.aab` to **Internal Testing** -> **Closed Testing** -> **Production**.
* **Update hygiene:** Increment `versionCode` (integer) and `versionName` (semver) in `android/app/build.gradle` on every release.
