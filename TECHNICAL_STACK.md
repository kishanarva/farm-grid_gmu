# FarmGrid — Full Technical Stack & Architecture

This document provides the complete technical overview of the **FarmGrid** (`farmgrid-frontend`) project, covering the frontend stack, state/persistence layer, external APIs, API key requirements, multi-language (i18n) architecture, routing, and build tooling.

---

## 1. Frontend Stack & Libraries

Defined in `package.json` and `index.html`:

- **Framework**: React `^19.0.0` + React DOM `^19.0.0`
- **Language**: TypeScript `~5.7.2` (`strict` mode enabled in `tsconfig.json`)
- **Routing**: `react-router-dom` `^7.4.0` (`BrowserRouter`, `Routes`, `Route`, `Navigate`) in `src/App.tsx`
- **Build Tool & Dev Server**: Vite `^6.2.0` with `@vitejs/plugin-react` `^4.3.4` (`vite.config.ts`)
- **Styling**:
  - Tailwind CSS `^3.4.17` (`tailwind.config.js`)
  - PostCSS `^8.5.3` (`postcss.config.js`) + Autoprefixer `^10.4.21`
  - Custom frosted-glass & scenic shell classes in `src/index.css`
- **Fonts & Icons** (loaded via Google Fonts CDN in `index.html`):
  - `Inter` & `Plus Jakarta Sans`
  - `Material Symbols Outlined`

---

## 2. Backend & Data Persistence Layer

- **Architecture**: Pure client-side Single-Page Application (SPA) — there is **no separate backend server or external database** in this repository.
- **Seed Data**: Initial equipment catalog, priority queue records, and conflict datasets are defined in `src/data/mockData.ts`.
- **Cross-Portal State & Persistence (`localStorage`)**: Managed in `src/utils/session.ts` to synchronize data live across the **Farmer**, **Owner**, and **Admin** portals:
  - Logged-in farmer identity (`farmgrid_logged_in_farmer`)
  - Shared farmer bookings (`farmgrid_farmer_bookings`)
  - Synced weather telemetry, request drafts, and Explainable AI (XAI) score breakdowns
  - Owner-registered machinery & equipment availability/maintenance status
  - Editable Farmer, Owner, and Admin profiles (including base64-uploaded profile avatars)
  - Active UI language preference (`farmgrid_language`)

---

## 3. External APIs & API Keys

- **API Keys Required**: **None (`0` API keys or `.env` secrets)**. No `VITE_*` or `API_KEY` environment variables are used anywhere in the codebase.
- **Live Weather & Geocoding API (Keyless)** in `src/pages/RequestResourcePage.tsx`:
  - **Open-Meteo Geocoding API**:
    `https://geocoding-api.open-meteo.com/v1/search` — resolves user-entered Indian cities/villages to latitude and longitude.
  - **Open-Meteo Weather Forecast API**:
    `https://api.open-meteo.com/v1/forecast` — fetches live `temperature_2m`, `relative_humidity_2m`, `wind_speed_10m`, and 48-hour `precipitation_probability` to compute weather risk (`OPTIMAL`, `MODERATE`, `HIGH RISK`) and AI priority bonuses.
  - Includes preset weather fallbacks (`jaipur`, `mandya`, `bengaluru`, `pune`, `ludhiana`) when offline or if geocoding fails.
- **Image Assets**:
  - Hosted image URLs in `src/data/mockData.ts` and `src/utils/session.ts`
  - Local scenic assets in `public/`
  - Client-side `FileReader` (`readAsDataURL`) for user-uploaded vehicle and profile pictures

---

## 4. Multi-Language (i18n) Architecture

Supports **13 major Indian languages** (`en`, `hi`, `kn`, `te`, `ta`, `ml`, `mr`, `gu`, `bn`, `pa`, `or`, `as`, `ur`) with automatic `dir="rtl"` support for Urdu:

- `src/i18n/translations.ts` — Key-based dictionaries (`INDIAN_LANGUAGES`, `TRANSLATIONS`) for navigation, hero section, portals, and section headers.
- `src/i18n/uiPhrases.ts` — Phrase dictionary (`UI_PHRASES`) for tables, form fields, buttons, equipment categories, and status badges.
- `src/i18n/LanguageContext.tsx` — Provides `LanguageProvider` and `useLanguage()` (`lang`, `setLang`, `t`), plus a `requestAnimationFrame`-scheduled `MutationObserver` with `WeakMap` original-text caching so all dashboards, tabs, modals, and placeholders translate simultaneously without overwriting React state.
- `src/components/LanguageSwitcher.tsx` — Shared language dropdown rendered in the public navbar, auth portal, Farmer layout, Owner dashboard, and Admin dashboard.

---

## 5. Application Routes & Portals

### Public & Auth
- `/` — `src/pages/LandingPage.tsx`
- `/equipment`, `/equipment/:id` — `src/pages/EquipmentListingPage.tsx`, `src/pages/EquipmentDetailsPage.tsx`
- `/auth` — `src/pages/AuthPortalPage.tsx` (role switcher for Farmer, Owner, Admin)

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

### Owner Portal (`src/pages/OwnerDashboardPage.tsx`, `/owner-dashboard`)
6 Tabs:
1. `Fleet Dashboard`
2. `Register Machinery`
3. `Total Revenue`
4. `Vehicle Used History`
5. `Review and Feedback`
6. `Status of Vehicle` (`Available` / `Maintenance` toggle synced to Farmer & Admin)

### Admin Portal (`src/pages/AdminDashboardPage.tsx`, `/admin-dashboard`)
11 Tabs:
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

## 6. Build & Run Commands

```bash
# Install dependencies
npm install

# Start Vite development server
npm run dev

# Type-check and build production bundle into dist/
npm run build

# Preview production bundle locally
npm run preview
```

