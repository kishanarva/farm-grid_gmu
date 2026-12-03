# FarmGrid — Smart Agricultural Resource Coordination

**FarmGrid** is a React + TypeScript + Tailwind CSS frontend application for intelligent agricultural equipment sharing, weather-aware priority scheduling, explainable AI (XAI) ranking, and booking management.

---

## Tech Stack

- **Framework:** React 19 + TypeScript
- **Build Tool:** Vite 6
- **Routing:** React Router DOM v7
- **Styling:** Tailwind CSS 3 + custom frosted-glass & 3D pop-up CSS animations
- **Typography & Icons:** `Plus Jakarta Sans`, `Inter`, and Google `Material Symbols Outlined`
- **Live Weather Telemetry:** Open-Meteo Geocoding & Forecast APIs (with instant regional presets)

---

## Getting Started

### Prerequisites
- Node.js 18+ and npm

### Installation & Local Development
```bash
npm install
npm run dev
```

### Production Build
```bash
npm run build
npm run preview
```

---

## Project Structure

```text
├── public/
│   └── farm-bg.jpg                  # Full-bleed scenic agricultural background
├── src/
│   ├── components/
│   │   ├── DashboardLayout.tsx      # Frosted-glass 3D sidebar + topbar app shell
│   │   └── PublicNavbar.tsx         # Public landing navigation bar
│   ├── data/
│   │   └── mockData.ts              # Equipment catalog, priority queue, schedule & conflict data
│   ├── pages/
│   │   ├── LandingPage.tsx          # Full-viewport scenic hero landing page
│   │   ├── AuthPortalPage.tsx       # Sign In / Register / Reset with Farmer, Owner, Admin roles
│   │   ├── FarmerDashboardPage.tsx  # KPIs, farmer-scoped Booking Activity, Weather Overview, Nearby Equipment
│   │   ├── RequestResourcePage.tsx  # 4-step Request Resource flow with live weather sync & Probability of Dispatch
│   │   ├── WeatherAnalysisPage.tsx  # Synced regional weather metrics, AI criticality advisory, 5-day forecast
│   │   ├── BookingsPage.tsx         # Farmer-scoped bookings table
│   │   ├── BookingStatusPage.tsx    # Step-by-step dispatch & status tracker
│   │   ├── PaymentsPage.tsx         # Invoices, paid/due totals, and UPI settlement
│   │   ├── SmartPriorityQueuePage.tsx # Searchable, sortable dynamic priority ranking table
│   │   ├── ExplainableAIPage.tsx    # Simple-word XAI breakdown connected to Request Resource
│   │   ├── EquipmentListingPage.tsx # Browse & filter 11 agricultural machines (public & farmer-embedded)
│   │   ├── EquipmentDetailsPage.tsx # Machine specs, hourly calculator, and booking confirmation
│   │   ├── AIInsightsPage.tsx       # Weather alerts, priority insights, and 5-day demand forecast
│   │   ├── VoiceAssistantPage.tsx   # Multilingual Voice AI (English, Kannada, Hindi, Telugu)
│   │   ├── OwnerDashboardPage.tsx   # Fleet management & availability toggles
│   │   ├── AdminDashboardPage.tsx   # Regional admin control center
│   │   ├── ConflictDetectionPage.tsx # Overlap detection & one-click AI resolution
│   │   ├── ScheduleHealingPage.tsx  # Breakdown simulation & 6-step autonomous reallocation
│   │   └── MasterSchedulePage.tsx   # Interactive Gantt timeline
│   ├── utils/
│   │   └── session.ts               # localStorage persistence for farmer session, bookings, weather, and XAI
│   ├── App.tsx                      # Application routes
│   ├── index.css                    # Design tokens, frosted-glass surfaces, and 3D animations
│   └── main.tsx                     # React entry point
├── index.html
├── package.json
├── tailwind.config.js
└── tsconfig.json
```

---

## Core Features & Routes

| Route | Description |
| :--- | :--- |
| `/` | Full-screen scenic hero landing page with **Get Started** and **See How It Works** |
| `/auth` | Sign In, Create Account, and Password Reset with role selection |
| `/farmer-dashboard` | Farmer overview with KPIs (**Active**, **Previous**, **Completed**, **Total Spent**), farmer-scoped **Booking Activity**, **Weather Overview**, and **Nearby Equipment** |
| `/request-resource` | 4-step dispatch coordination: **1. Select Resource Type**, **2. Farm Information** (with live location weather **Sync** & **AI Weather Criticality Decision**), **3. Operational Schedule** (auto-calculated end time), and **4. Probability of Dispatch** (analyzing the priority queue & nearby units) |
| `/weather-analysis` | Detailed weather metrics, AI criticality advisory, and 5-day field window forecast synced with **Request Resource** |
| `/bookings` | Farmer-scoped machinery bookings list |
| `/booking-status` | Live 4-stage progress tracker (**Request Logged** → **AI Priority Ranked** → **Operator Assigned** → **Dispatched**) |
| `/payments` | Invoice history, paid/pending totals, and one-click settlement |
| `/priority-queue` | Dynamic priority queue with urgency filters, sorting, and live **Request Resource** integration |
| `/explainable-ai` | Plain-language **Explainable AI (XAI)** breakdown showing why a farmer received their rank and score |
| `/farmer-equipment` | Dashboard-embedded equipment catalog with category pills, distance, price, and availability filters |
| `/farmer-equipment/:id` | Equipment details & booking form that persists directly to the farmer's **Booking** tab |
| `/ai-insights` | Synced AI insights, standby readiness, and 5-day regional demand forecast |
| `/voice-assistant` | Multilingual Voice AI assistant (English, Kannada, Hindi, Telugu) |

---

## Visual Design System

- **Palette:** Primary Dark Green (`#075C35`), Secondary Green (`#16834B`), Bright Accent (`#2FB344`), Light Green Surface (`#E9F5EA`), Canvas (`#F7F9F4`), Hero Tint (`#F2F3ED`), Primary Text (`#17251C`), Muted Text (`#718078`), Border (`#E5EAE5`).
- **Surfaces:** Fixed full-viewport scenic background with translucent veil and frosted-glass sidebar, topbar, and cards (`backdrop-filter: blur(10px–12px)`).
- **Animations:** 3D pop-up sidebar navigation hover/active states and `popIn3D` card entrance transitions.

