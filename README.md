# BrightSteps 🌿

A calm, compassionate recovery support and treatment navigation platform for people struggling with alcohol or substance use — and the people who love them.

- **Kai** — an emotional support companion for cravings, anxiety, shame, and hard moments.
- **Nia** — a resource planning assistant that helps find treatment, prepare for intake, and build a step-by-step recovery plan.
- **Resource search** — detox, inpatient, outpatient, MAT, meetings, and crisis centers, filterable by insurance and cost.
- **Recovery plan** — an editable checklist (Today / Next 24 hours / This week / Ongoing support).
- **Crisis safety** — deterministic crisis-language detection that short-circuits AI chat, shows 911/988 guidance, and logs a safety flag for admin review.

> **Important:** BrightSteps is a support tool, not a medical provider, therapist, or emergency service. In a crisis, call **911** or call/text **988** (U.S. Suicide & Crisis Lifeline).

## Stack

- [Next.js 16](https://nextjs.org) (App Router, Turbopack, React 19, `proxy.ts` instead of legacy middleware)
- TypeScript + Tailwind CSS v4 (theme defined in `app/globals.css`)
- [Supabase](https://supabase.com) — auth, Postgres with Row Level Security, storage-ready
- OpenAI API — server-side only, for Kai and Nia
- Google Maps + Stripe — env placeholders for future distance search and donations

## Setup

### 1. Install

```bash
npm install
```

### 2. Environment

Copy `.env.example` to `.env.local` and fill in:

| Variable | Where to get it |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase dashboard → Project Settings → API |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Same page (anon/publishable key) |
| `OPENAI_API_KEY` | platform.openai.com — **server-side only, never exposed to the browser** |
| `OPENAI_MODEL` | optional, defaults to `gpt-4o-mini` |

### 3. Database

Migrations live in `supabase/migrations/`, seed data in `supabase/seed.sql`.

If your Supabase project isn't set up yet, run the migration and seed against it (via the Supabase MCP server, SQL editor, or `supabase db push` with the CLI). The migration creates:

`profiles`, `intake_forms`, `resources`, `saved_resources`, `recovery_plans`, `chat_sessions`, `chat_messages`, `safety_flags`

…with RLS on every table, explicit Data API grants, a `handle_new_user` trigger that creates a profile on signup, and a `public.is_admin()` helper used by admin policies.

### 4. Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 5. Make yourself an admin

Sign up in the app, then in the Supabase SQL editor:

```sql
update public.profiles set role = 'admin' where email = 'you@example.com';
```

The admin dashboard lives at `/admin` (users, intake forms, plans, resource CRUD, safety flags).

## Routes

| Route | What it is |
| --- | --- |
| `/` | Landing page |
| `/signup`, `/login` | Auth (email + password) |
| `/onboarding` | Optional intake questions (help type, substance, urgency, insurance, transportation) |
| `/dashboard` | Plan status, quick actions, saved resources |
| `/kai` | Emotional support chat |
| `/nia` | Planning chat + recovery plan generator |
| `/resources` | Search & filter treatment resources, save / add to plan |
| `/plan` | Editable recovery plan checklist |
| `/family` | Guidance for families and loved ones |
| `/admin`, `/admin/users`, `/admin/resources` | Admin (role-gated) |

## Architecture notes

- **AI calls never run in the browser.** `/api/chat` and `/api/plan` are route handlers; `lib/ai/` holds `generateKaiResponse`, `generateNiaPlan`, and the prompts.
- **Crisis handling:** `lib/ai/crisis.ts` (`detectCrisisLanguage`) screens every user message *before* any model call. On a hit it stores a `safety_flags` row, returns fixed 911/988 guidance, and opens a crisis modal.
- **Security:** RLS everywhere (users only see their own data; admins via `is_admin()`); column-level grants stop users from changing their own `role`; auth session refresh + route protection in `proxy.ts` (Next 16's middleware replacement).
- **Mock data:** resource listings are fictional sample data seeded for New York and Florida. Swap in a real provider API later behind the same `resources` table shape.

## MVP status

✅ Sign up / login · onboarding · Kai chat with crisis detection · Nia chat + plan generation · resource search/filter/save · editable plan checklist · admin resource CRUD & safety-flag review
🔜 Stripe donations · Google Maps distances · share/download plan · facility outreach & intake scheduling
