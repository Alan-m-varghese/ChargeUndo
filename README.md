# CHARGE undo

> **Find a Charge. Anywhere.**  
> EV charging station discovery, proximity ranking, and community wallbox hosting for Kerala and across India.

[![Live Demo](https://img.shields.io/badge/Live-charge--undo.vercel.app-8CF06B?style=flat-square&logo=vercel&logoColor=black)](https://charge-undo.vercel.app/)
[![Frontend](https://img.shields.io/badge/React_18-TypeScript-3178C6?style=flat-square&logo=react&logoColor=white)](https://react.dev/)
[![Edge API](https://img.shields.io/badge/Cloudflare-Workers_+_D1_+_R2-F38020?style=flat-square&logo=cloudflare&logoColor=white)](https://workers.cloudflare.com/)
[![Bundler](https://img.shields.io/badge/Vite-6-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vitejs.dev/)

---

## Overview

**CHARGE undo** aggregates verified public charging corridors and private community wallbox chargers into a fast, minimalist dark-mode web application. Drivers can discover stations near their live GPS coordinates, filter by search radius and EV connector compatibility, bookmark favourites, inspect station details and community photos, and launch turn-by-turn Google Maps navigation.

---

## Key Features

- **Nearby Charger Discovery (`/api/stations/nearby`)**
  - Uses the browser Geolocation API on explicit user interaction (never auto-prompted on page load).
  - Pre-filters coordinates using a latitude/longitude bounding box in Cloudflare D1 and ranks stations via Haversine distance, registered EV connector compatibility, verification state, and peak output power.
  - Supports `5 km`, `10 km`, `25 km`, and `50 km` radius switching without re-requesting GPS permission.
- **Multi-Source Data Ingestion & Deduplication**
  - **OpenStreetMap** (`server/osm-importer.ts`) — typed OSM node/way identities via Overpass API with fallback cache.
  - **BEE India** (`server/bee-importer.ts`) — normalized records from the Bureau of Energy Efficiency (*EV Public Charging Stations Data till 26th October 2025*).
  - **OpenChargeMap** (`server/ocm-importer.ts`) — official v3 API integration filtered with `opendata=true`, secured via Cloudflare Worker secret (`OPENCHARGEMAP_API_KEY`).
  - **Duplicate Detection** (`server/duplicate-detector.ts`) — flags potential cross-source duplicates into `station_duplicate_flags` for admin review alongside `import_runs` audit logging.
- **Driver Experience**
  - **Unified Explore Directory**: Real-time search by station name, city, pincode, or operator with category segmentation (`All Stations`, `Public Corridors`, `Community Hosts`) and city quick filters.
  - **Station Details & Moderation**: View connectors, peak kW output, tariff status, clean formatted addresses, verified photos, and submit community station photos (`POST /api/stations/:id/images`).
  - **My Favourites & My Vehicles**: Persistent local bookmarking (`src/utils/favourites.ts`) and EV connector profile matching (`src/types/vehicle.ts`).
  - **Google Maps Navigation**: Direct external navigation links without heavy embedded map overhead.
- **Community Host Mode**
  - Unified account model allowing EV drivers to browse **List Your Charger** freely and activate Host Mode upon listing submission (with an explicit on/off toggle in **User Profile**).
- **Security & Analytics**
  - Client-side registration and authentication (`src/context/AuthContext.tsx`) with RFC-style email validation (`src/utils/validation.ts`), salted SHA-256 hashing via Web Crypto API, and strict login verification.
  - Google Tag Manager integration (`index.html`) with a type-safe, debounced, PII-free `dataLayer` event utility (`src/utils/analytics.ts`).

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React 18, TypeScript, React Router v6, Tailwind CSS, Lucide Icons |
| **Build Tooling** | Vite 6 + custom Cloudflare Worker dev middleware (`vite.config.ts`) |
| **Edge Backend** | Cloudflare Workers (`server/index.ts`, `server/nearby.ts`) |
| **Database** | Cloudflare D1 (SQLite) with local dev adapter (`server/local-d1.ts`) |
| **Media Storage** | Cloudflare R2 / D1 image fallback (`server/local-r2.ts`) |
| **Deployment** | Vercel (Frontend + `/api/*` edge rewrite in `vercel.json`) & Cloudflare Workers (`wrangler.toml`) |

---

## Project Structure

```text
├── index.html                          # Entry HTML with Google Tag Manager container
├── package.json                        # Scripts & dependencies
├── vercel.json                         # Vercel SPA + Cloudflare Worker /api/* proxy rewrites
├── wrangler.toml                       # Cloudflare Worker & D1 database bindings
├── vite.config.ts                      # Vite config + local Worker API adapter
├── data/
│   └── bee_kerala_stations.csv         # Normalized BEE India Kerala station dataset
├── migrations/
│   └── 0001_initial_schema.sql         # D1 schema (stations, connectors, images, flags, runs)
├── server/
│   ├── index.ts                        # Cloudflare Worker HTTP router & admin moderation APIs
│   ├── nearby.ts                       # Bounding-box D1 query, Haversine & suitability ranking
│   ├── osm-importer.ts                 # OpenStreetMap importer
│   ├── bee-importer.ts                 # BEE India dataset importer
│   ├── ocm-importer.ts                 # OpenChargeMap API v3 importer
│   ├── duplicate-detector.ts           # Cross-source proximity & name duplicate detector
│   ├── dev-adapter.ts                  # Local Vite middleware bridge to Worker fetch handler
│   ├── local-d1.ts                     # Local SQLite-backed D1 emulation for development
│   └── local-r2.ts                     # Local R2 emulation for development
└── src/
    ├── App.tsx                         # Public, Auth, and Protected App routes
    ├── context/AuthContext.tsx         # Salted SHA-256 auth & Host Mode state
    ├── components/
    │   ├── discovery/                  # Homepage Apple Bento station preview
    │   ├── hero/                       # Landing Hero, RollingText, HeroVisual
    │   ├── layout/                     # Navbar, Footer, AppLayout sidebar
    │   └── stations/                   # Shared AppleStationCard component
    ├── pages/
    │   ├── LandingPage.tsx             # Public homepage
    │   ├── auth/                       # Login, Register, Forgot Password
    │   └── app/                        # Explore, Station Details, Favourites, Vehicles, List Charger, Profile, Admin
    └── utils/
        ├── analytics.ts                # Type-safe GTM dataLayer helper
        ├── favourites.ts               # Favourites storage & cross-view sync
        ├── formatStation.ts            # Address, power, tariff & verification formatters
        ├── geolocation.ts              # Browser Geolocation wrapper & Google Maps URL builder
        └── validation.ts               # Email, phone, and password validation rules
```

---

## Database Schema

Defined in [`migrations/0001_initial_schema.sql`](migrations/0001_initial_schema.sql):

- **`stations`**: Core station records (`id`, `station_name`, `provider_name`, `address`, `city`, `latitude`, `longitude`, `charging_power_kw`, `pricing_type`, `price`, `listing_type`, `source_name`, `source_id`, `verification_status`, `availability_status`).
- **`connectors`**: 1-to-many connector ports per station (`connector_type`, `power_kw`, `current_type`, `stalls_count`).
- **`station_images`**: Community and operator photo submissions with `pending` / `approved` / `rejected` moderation workflow.
- **`station_duplicate_flags`**: Similarity score and resolution workflow for cross-source duplicate candidates.
- **`import_runs`**: Audit log tracking fetched, inserted, updated, and flagged record counts per source sync.

---

## API Reference

All API routes are served by the Cloudflare Worker in [`server/index.ts`](server/index.ts):

### Public Endpoints
- `GET /api/health` — Worker and D1 connectivity status.
- `GET /api/stations` — Filter stations by `city`, `type` (`official` | `community`), `verification`, `search`, `limit`, and `offset`.
- `GET /api/stations/nearby` — Query nearby stations (`latitude`, `longitude`, `radiusKm`, optional `connectorType`) ranked by proximity and suitability.
- `GET /api/stations/:id` — Retrieve full station details, connectors, and approved photographs.
- `POST /api/stations/:id/images` — Upload a station photo (`JPG`, `PNG`, `WebP`, max 5 MB) in `pending` state.
- `GET /api/stations/:id/images` — List approved photos for a station.
- `GET /api/images/:key` — Serve stored station images with cache headers.

### Admin Endpoints *(Protected by `ADMIN_API_KEY`)*
- `POST /api/import/osm` — Run OpenStreetMap Kerala import.
- `POST /api/import/bee` — Run BEE India dataset import.
- `POST /api/import/ocm` — Run OpenChargeMap open-data import.
- `POST /api/admin/images/:id/review` — Approve or reject uploaded station photographs.
- `POST /api/admin/stations/:id/review` — Update station verification status (`verified`, `rejected`, `pending_review`, `unverified`).
- `GET /api/admin/stats` — Platform station, connector, and moderation metrics.
- `GET /api/admin/import-runs` — View dataset import history.
- `GET /api/admin/duplicate-flags` — Inspect flagged duplicate station pairs.

---

## Getting Started

### Prerequisites
- Node.js 18+
- npm
- Cloudflare Wrangler CLI (for D1 migrations & Worker deployment)

### 1. Install Dependencies
```bash
npm install
```

### 2. Run Locally (Frontend + Local Worker API)
```bash
npm run dev
```
Vite serves the frontend alongside the local Cloudflare Worker middleware (`server/dev-adapter.ts`) for `/api/*` routes.

### 3. Typecheck & Production Build
```bash
npm run build
```

### 4. Cloudflare Worker & D1 Deployment
```bash
# Apply D1 schema migration
npx wrangler d1 migrations apply charge_undo_d1 --remote

# Configure Worker secrets (optional for live OpenChargeMap & Admin APIs)
npx wrangler secret put OPENCHARGEMAP_API_KEY
npx wrangler secret put ADMIN_API_KEY

# Deploy Worker
npx wrangler deploy
```

---

## Data Attribution

- **OpenStreetMap**: EV charging POI data sourced from OpenStreetMap contributors under the [Open Database License (ODbL 1.0)](https://opendatacommons.org/licenses/odbl/).
- **Bureau of Energy Efficiency (BEE), Ministry of Power, Govt. of India**: Public EV charging station records extracted from *EV Public Charging Stations Data till 26th October 2025*.
- **OpenChargeMap**: Open-data charging records retrieved via the [OpenChargeMap API v3](https://www.openchargemap.org/develop/api) (`opendata=true`).
