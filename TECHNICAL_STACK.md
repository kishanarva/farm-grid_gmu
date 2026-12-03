# FarmGrid — Full Technical Stack & Architecture

This document provides the complete technical overview of the **FarmGrid** platform, covering the React/Vite frontend, Express backend API server, Supabase PostgreSQL database/Auth/Storage/Realtime layer, external APIs, multi-language (i18n) engine, image optimization, and build commands.

---

## 1. Frontend Stack & Libraries

Defined in `package.json`, `index.html`, and `vite.config.ts`:

- **Framework**: React `^19.0.0` + React DOM `^19.0.0`
- **Language**: TypeScript `~5.7.2` (`strict` mode enabled in `tsconfig.json`)
- **Routing**: `react-router-dom` `^7.4.0` (`BrowserRouter`, `Routes`, `Route`, `Navigate`) in `src/App.tsx`
- **Build Tool & Dev Server**: Vite `^6.2.0` with `@vitejs/plugin-react` `^4.3.4` (`vite.config.ts`), configured with a `/api` proxy to `http://localhost:4000`
- **Styling**:
  - Tailwind CSS `^3.4.17` (`tailwind.config.js`)
  - PostCSS `^8.5.3` (`postcss.config.js`) + Autoprefixer `^10.4.21`
  - Custom frosted-glass & scenic shell classes in `src/index.css`
- **Fonts & Icons** (loaded via Google Fonts CDN in `index.html`):
  - `Inter` & `Plus Jakarta Sans`
  - `Material Symbols Outlined`
- **Backend & Supabase Clients**:
  - `@supabase/supabase-js` `^2.120.0` (`src/lib/supabase.ts`)
  - `src/lib/api.ts` (`backendApi`) — authenticated `/api` client forwarding Supabase JWT `access_token`

---

## 2. Backend API Server (`server/`)

- **Runtime & Framework**: Node.js (ESM) + Express `^5.3.0` + `cors` `^2.8.6` + `dotenv` `^18.0.10`
- **Entrypoint**: `server/index.mjs` (runs on `http://localhost:4000`, also serves `dist/` static assets when `NODE_ENV=production`)
- **Auth & RBAC Middleware** (`server/middleware/auth.mjs`, `server/lib/supabase.mjs`):
  - `optionalAuth`, `requireAuth`, and `requireRole(...allowedRoles)`
  - Verifies caller Supabase JWT via `supabasePublic.auth.getUser(token)` and instantiates per-request RLS-scoped Supabase clients (`createUserSupabaseClient(token)`)
- **Domain Services & REST Endpoints**:
  - **Health Check** (`server/index.mjs`):
    - `GET /api/health` — verifies live connectivity to Supabase
  - **AI Priority Queue, Explainable AI (XAI) & Voice** (`server/services/aiEngine.mjs`, `server/routes/ai.mjs`):
    - `POST /api/ai/score-request` — scores priority, dispatch probability, delays, alternative equipment, and XAI factor breakdowns using live Supabase `equipment` + weather telemetry, persisting to `resource_requests`
    - `GET /api/ai/priority-queue` — fetches anonymized live queue rankings via `get_anonymized_priority_queue()` RPC
    - `POST /api/ai/insights` — generates Farmer and Owner insights from live equipment & weather data
    - `POST /api/voice/interpret` — parses natural-language commands into FarmGrid routes and replies
  - **Weather & Farming Advisories** (`server/routes/weather.mjs`):
    - `GET /api/weather/analyze?location=...` — geocoding + 5-day forecast proxy (Open-Meteo) with 5-minute in-memory caching, equipment operational impact, and Supabase `weather_snapshots` sync
  - **Bookings, Availability & Autonomous Schedule Healing** (`server/routes/bookings.mjs`):
    - `POST /api/bookings/check-availability` — validates `equipment.status`, `equipment_availability` slots, and overlapping `bookings`
    - `POST /api/bookings` — creates bookings, computes commission from `platform_settings`, locks calendar slots, and logs `activity_logs`
    - `PATCH /api/bookings/:id/status` — handles status transitions, dispatch updates, and cancellations
    - `POST /api/healing/detect-conflicts` & `POST /api/healing/auto-heal` — detects overlapping bookings or maintenance disruptions, finds standby units, applies a 60-minute transit buffer, and notifies farmers via `send_notification()`
  - **Payments, Commissions & Receipts** (`server/routes/payments.mjs`):
    - `POST /api/payments/checkout` — reads `commission_pct`, generates `invoice_number` & `transaction_id`, and records completed transactions in `payments`
    - `POST /api/payments/:id/refund` — handles refund requests & admin approvals
    - `GET /api/payments/:id/receipt` — generates downloadable HTML receipts
  - **Admin Analytics & Reports** (`server/routes/admin.mjs`):
    - `GET /api/admin/summary` — admin-only KPIs via `admin_dashboard_summary()` RPC
    - `GET /api/admin/reports/:type` — admin-only downloadable CSV reports (`farmers`, `owners`, `equipment`, `bookings`, `revenue`, `activity`)

---

## 3. Database, Auth, Storage & Realtime (Supabase)

- **Supabase Client & Env**:
  - `.env` / `.env.example` (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`; service role keys are never exposed in frontend code)
  - Initialized in `src/lib/supabase.ts`
- **PostgreSQL Tables**:
  - `user_profiles` (1-to-1 with `auth.users`, stores Farmer/Owner/Admin profiles, `verification_status`, `account_status`)
  - `equipment` (machinery specs, brand/model/year, pricing, `condition_status`, `maintenance_status`, `approval_status`, 5-state `status`: `Available`, `Booked`, `In Use`, `Under Maintenance`, `Unavailable`)
  - `bookings` (FKs to farmer/owner/equipment/request, 10-stage status lifecycle + `status_history` timeline, dispatch tracking)
  - `resource_requests` (4-step request data, weather risk, `priority_score`, `dispatch_probability`, `xai_factors`)
  - `equipment_availability` (calendar date slots with unique `(equipment_id, slot_date)` constraint)
  - `maintenance_records`, `payments`, `reviews`, `booking_disputes`, `notifications`, `weather_snapshots`, `platform_settings`, `activity_logs`
  - Legacy `profiles` and `app_state` preserved for non-destructive compatibility (`src/utils/session.ts`)
- **Security, Automation & Realtime**:
  - Row Level Security (RLS) enforced across all tables using `get_my_role()` and `is_admin()` (`SECURITY DEFINER`) helpers
  - Triggers: `handle_new_user()`, `prevent_role_escalation()`, `prevent_unavailable_booking()`, `handle_booking_lifecycle()`, `notify_on_booking_event()`, `compute_payment_commission_and_sync()`, `sync_booking_on_payment_completed()`, `sync_equipment_rating()`
  - `farmgrid-media` Storage bucket for compressed equipment photos and avatars
  - `supabase_realtime` publication enabled for live cross-portal updates

---

## 4. External APIs, Environment Keys & Image Assets

- **Supabase Credentials** (`.env`): `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (publishable key).
- **Live Weather & Geocoding API (Keyless)**:
  - Open-Meteo Geocoding API (`https://geocoding-api.open-meteo.com/v1/search`)
  - Open-Meteo Weather Forecast API (`https://api.open-meteo.com/v1/forecast`)
- **Image Optimization**:
  - Real-life agricultural tractor & machinery photos compressed locally in `public/images/` (`mahindra-tractor.jpg`, `swaraj-tractor.jpg`, `john-deere-5310.jpg`, `combine-harvester.jpg`, `rotavator-tiller.jpg`, `power-tiller.jpg`, `seed-drill.jpg`, `cultivator.jpg`, `boom-sprayer.jpg`, `paddy-banner.jpg`, `ai-avatar.svg`)
  - Optimized scenic background `public/farm-bg.jpg` with `<link rel="preload" as="image">` in `index.html`
  - Client-side `<canvas>` compression in `src/utils/imageOptimize.ts` before uploading to Supabase Storage or saving avatars

---

## 5. Multi-Language (i18n) Architecture

Supports **13 major Indian languages** (`en`, `hi`, `kn`, `te`, `ta`, `ml`, `mr`, `gu`, `bn`, `pa`, `or`, `as`, `ur`) with automatic `dir="rtl"` support for Urdu:

- `src/i18n/translations.ts` — Key-based dictionaries (`INDIAN_LANGUAGES`, `TRANSLATIONS`)
- `src/i18n/uiPhrases.ts` — Phrase dictionary (`UI_PHRASES`) for tables, forms, buttons, equipment categories, and statuses
- `src/i18n/LanguageContext.tsx` — `LanguageProvider`, `useLanguage()`, and a `requestAnimationFrame`-scheduled `MutationObserver` with `WeakMap` original-text caching
- `src/components/LanguageSwitcher.tsx` — Shared language switcher across public, auth, Farmer, Owner, and Admin views

---

## 6. Application Routes & Portals

### Public & Auth
- `/` — `src/pages/LandingPage.tsx`
- `/equipment`, `/equipment/:id` — `src/pages/EquipmentListingPage.tsx`, `src/pages/EquipmentDetailsPage.tsx`
- `/auth` — `src/pages/AuthPortalPage.tsx` (Supabase Auth: Sign In, Farmer/Owner Registration, Forgot/Reset Password, role-based redirect)

### Farmer Portal (`src/components/DashboardLayout.tsx`)
- `/farmer-dashboard` — `src/pages/FarmerDashboardPage.tsx`
- `/request-resource` — `src/pages/RequestResourcePage.tsx`
- `/weather-analysis` — `src/pages/WeatherAnalysisPage.tsx`
- `/bookings` — `src/pages/BookingsPage.tsx`
- `/booking-status` — `src/pages/BookingStatusPage.tsx`
- `/payments` — `src/pages/PaymentsPage.tsx`
- `/priority-queue` — `src/pages/SmartPriorityQueuePage.tsx`
- `/explainable-ai` — `src/pages/ExplainableAIPage.tsx`
- `/farmer-equipment`, `/farmer-equipment/:id` — `src/pages/EquipmentListingPage.tsx`, `src/pages/EquipmentDetailsPage.tsx`
- `/ai-insights` — `src/pages/AIInsightsPage.tsx`
- `/voice-assistant`, `/master-schedule`, `/conflict-detection`, `/schedule-healing`

### Owner Portal (`src/pages/OwnerDashboardPage.tsx`, `/owner-dashboard` — Supabase + Realtime)
6 Sidebar Tabs:
1. `Fleet Dashboard` (Owner profile, verification status, total equipment, registered fleet, recent booking activity)
2. `Register Machinery` (Equipment specs, brand/model/year, condition, hourly/daily rates, Storage image uploads)
3. `Total Revenue` (Total & monthly revenue, completed/pending payments, platform commission, net earnings, transaction history)
4. `Vehicle Used History` (Booking ID, equipment, farmer, usage date, duration, amount, status filter)
5. `Review and Feedback` (Completed-booking reviews, star ratings, written feedback, owner replies)
6. `Status of Vehicle` (Card controls for `Available`, `Booked`, `In Use`, `Under Maintenance`, `Unavailable`)

### Admin Portal (`src/pages/AdminDashboardPage.tsx`, `/admin-dashboard`)
11 Sidebar Tabs:
1. `Overview`
2. `Regional Mapping`
3. `Equipment Management`
4. `Farmer Management`
5. `Owner Management`
6. `Booking Management`
7. `Conflict Resolve`
8. `Feedback and Review`
9. `Automation Healing`
10. `Notifications`
11. `System Settings`

---

## 7. Build & Run Commands

```bash
# Install dependencies
npm install

# Start Vite frontend development server (proxies /api -> localhost:4000)
npm run dev

# Start Express backend API server (port 4000)
npm run server

# Type-check and build production bundle into dist/
npm run build

# Preview production bundle locally
npm run preview
```
