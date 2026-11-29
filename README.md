# DISHA — Your Hospital, Simplified

Less confusion. Less waiting. Better access.

DISHA is a low-bandwidth hospital **navigation and queue-management** platform for
public hospitals. It guides patients through registration, consultation, labs and
pharmacy with step-by-step visual and audio instructions in regional languages,
and gives staff tools to manage patient flow.

> **Demo disclaimer:** DISHA is a demonstration project with a fictional hospital
> ("Disha Demo Government Hospital") and simulated data. It must not be used for
> real medical decisions, and regional translations require native-speaker review
> before any real-world deployment.

---

## Quick start

```bash
npm install
npm run dev
```

Open http://localhost:3000. The app runs in **demo mode** out of the box — no
account, no credentials, no external services. All data is stored in your
browser (localStorage).

### Demo staff login

| Field    | Value |
| -------- | ----- |
| Username | `admin` |
| Password | `disha-demo-2024` |

(Configurable via `NEXT_PUBLIC_DEMO_STAFF_USERNAME` / `NEXT_PUBLIC_DEMO_STAFF_PASSWORD`.)

---

## What is included

- **Landing page** with a custom SVG hospital floor-plan illustration
- **4-step onboarding** — language → hospital → purpose → confirm, generating a
  secure visit ID, guest access code, queue token and QR code (no documents)
- **Patient dashboard** — next stop, live queue, quick actions, journey preview
- **Interactive SVG hospital map** — 3 fictional floors, pan/zoom, floor
  selection, directory, current-location/destination markers
- **Indoor navigation engine** — Dijkstra shortest path, wheelchair-accessible
  routes, multi-floor lift routing, unavailable-corridor handling, step-by-step
  audio instructions
- **QR checkpoints** — scan (camera, where supported) or enter codes manually;
  staff can generate/download checkpoint QR codes
- **Digital queues** — per-department tokens, live serving updates, estimates,
  missed-token recovery, pause/resume (staff)
- **Journey tracker** — vertical timeline; staff can add/reorder/complete steps
- **8-language i18n** — English, हिन्दी, ਪੰਜਾਬੀ, বাংলা, मराठी, தமிழ், తెలుగు
- **Voice assistant** — rule-based intent matching against real map + queue data
- **Smart wait assistant** — nearby facility suggestions based on queue position
- **Caregiver connect** — `/caregiver/<code>` to follow a visit
- **Staff/admin console** — queues, departments, journeys, maps, checkpoints,
  analytics (Recharts), announcements, feedback, settings
- **PWA** — manifest, service worker, offline shell, SVG app icons
- **Dark/light/system theme** with no flash-of-wrong-theme

## Tech stack

| Layer | Choice |
| ----- | ------ |
| Frontend | Next.js (App Router), React, TypeScript (strict), Tailwind CSS |
| Backend | Convex (schema, queries, mutations, actions, crons, custom auth) |
| UI primitives | Radix UI (Dialog, Select, Tabs, Switch, Toast, Tooltip, Dropdown) |
| Icons | Lucide React |
| Animation | Framer Motion (available for restrained motion) |
| Charts | Recharts |
| i18n | i18next + react-i18next |
| Speech | Web Speech API |
| QR | `qrcode` (generation) + native `BarcodeDetector` (scanning) |
| Testing | Vitest (unit) + Playwright (e2e config included) |

## Scripts

| Script | Purpose |
| ------ | ------- |
| `npm run dev` | Start Next.js dev server |
| `npm run dev:convex` | Start Convex dev server |
| `npm run dev:all` | Run both together (uses `concurrently`) |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint |
| `npm run test` | Vitest unit tests |
| `npm run test:e2e` | Playwright e2e tests (requires `npx playwright install`) |

## Environment

Copy `.env.example` to `.env.local`. The app works fully without any values set
(demo mode). To connect the real backend, see below.

## Connecting Convex (production backend)

The full Convex backend lives in `convex/` (`schema.ts`, `queries.ts`,
`mutations.ts`, `actions.ts`, `crons.ts`, `auth.ts`). To use it instead of demo
mode:

1. Install the CLI and sign in:
   ```bash
   npx convex dev
   ```
   This prompts you to create/select a project and prints a deployment URL.
2. Add the values it prints to `.env.local`:
   ```
   NEXT_PUBLIC_CONVEX_URL=https://your-project.convex.cloud
   CONVEX_DEPLOYMENT=dev:your-project
   ```
3. Seed the demo data and an admin:
   ```bash
   npx convex run mutations:seedDemoData
   npx convex run actions:seedAdmin -- '{"username":"admin","password":"change-me","name":"Demo Administrator","role":"admin"}'
   ```
4. Run `npm run dev:all` and restart the app.

> Note: the Convex backend mirrors the demo store's domain model. The client-side
> `src/lib/demo/store.ts` is the reference implementation used when
> `NEXT_PUBLIC_CONVEX_URL` is unset. Wire the Convex queries/mutations into the
> store layer when switching to production (the shapes are identical).

### Auth note

`convex/auth.ts` implements minimal scrypt password auth with session tokens so
the project is self-contained. For production, prefer `@convex-dev/auth` with
OAuth or a managed identity provider.

## Project structure

```
convex/               Convex backend (schema, queries, mutations, actions, crons, auth)
src/app/              App Router pages (public, patient, staff, admin, caregiver)
src/components/       UI kit, layout shells, map, smart-wait, logo
src/lib/              types, i18n, demo store, navigation engine, queue, speech, qr
public/               PWA manifest, service worker, icons
tests/                Vitest unit tests
```

## Testing

```bash
npm run test        # Dijkstra engine + i18n completeness
npm run typecheck   # TypeScript strict
```

`tests/dijkstra.test.ts` verifies shortest-path, wheelchair routing, unavailable
corridor handling and instruction generation. `tests/i18n.test.ts` verifies all
eight locales provide the core patient-facing keys with non-empty values.

## Design system

Tokens live as CSS variables in `src/app/globals.css` (light + dark). Key brand
values: primary `#176B5B`, surface `#FFFFFF`, background `#F7F8F5` (light);
primary `#83C9B3`, surface `#1B2420`, background `#111815` (dark). Typography is
Manrope (display) + Inter (body) with Noto Sans regional fallbacks.

## Disclaimer

This is a hackathon/demonstration project. Map distances and waiting times are
clearly-labelled estimates. It is not affiliated with any real hospital.
