# AgriProfit

**Agricultural Market Intelligence & Net Profit Recommendation Platform**

AgriProfit helps farmers in Maharashtra compare daily APMC mandi prices from the Government of India's AGMARKNET dataset, account for transportation and selling expenses, and identify the market that delivers the highest estimated **net profit** — not just the highest headline price.

---

## Table of Contents

- [Project Overview](#project-overview)
- [Problem Statement](#problem-statement)
- [Proposed Solution](#proposed-solution)
- [Main Features](#main-features)
- [Technology Stack](#technology-stack)
- [System Architecture](#system-architecture)
- [Project Folder Structure](#project-folder-structure)
- [API Endpoints](#api-endpoints)
- [Installation Instructions](#installation-instructions)
- [Environment Configuration](#environment-configuration)
- [How to Run Locally](#how-to-run-locally)
- [Data Transparency & Known Notes](#data-transparency--known-notes)
- [Future Improvements](#future-improvements)

---

## Project Overview

AgriProfit (V1.0) is a full-stack web application built with **React**, **Node.js/Express**, and **MongoDB Atlas**. It combines secure farmer accounts, personal crop listings, daily reported AGMARKNET mandi prices (`data.gov.in`), a transparent net profit & transportation cost calculation engine, saved historical analysis snapshots, and full **English / Marathi** (`en` / `mr`) language support.

---

## Problem Statement

Farmers often choose a mandi based solely on the highest quoted price per quintal. However, higher-priced distant markets can result in **lower take-home profit** once transportation costs, mandi charges, labour/hamali fees, and other expenses are deducted. On top of that, daily mandi data can be hard to compare quickly, especially across mobile devices and in regional languages like Marathi.

---

## Proposed Solution

AgriProfit provides a single farmer-friendly workflow that:

1. Fetches daily reported APMC prices from the official **AGMARKNET (`data.gov.in`)** API via a secure backend proxy (with 15-minute caching and zero exposed API keys).
2. Lets farmers select one of their listed crops (or enter a crop and quantity manually) and calculate **actual estimated net profit** across multiple mandis.
3. Supports **per-market transportation cost estimation** (`road distance in km × cost per km`) alongside manual overrides and clearly marked **Estimated** vs **Manual** badges.
4. Ranks markets from highest to lowest net profit and highlights the earnings difference between the #1 and #2 options.
5. Saves immutable **Profit History** snapshots in MongoDB Atlas so past calculations remain unchanged even when market prices update later.
6. Supports instant **English and Marathi** switching persisted to the farmer's MongoDB profile.

---

## Main Features

- **Authentication & Authorization**: Register with mobile number or optional email, log in with mobile or email, bcrypt password hashing, JWT authentication, and per-farmer resource isolation.
- **Farmer Dashboard**: Live KPI cards sourced directly from MongoDB (`Total Products Listed`, `Unique Crops`, `Recent Profit Analysis`, `Most Profitable Market`), latest 3 saved analyses, quick actions, and product management links.
- **Product Management (CRUD)**: Add, view, edit, and delete harvested crop listings (crop, quantity, unit, quality grade, harvest date, village/district/state, expected price, status).
- **Market Price Comparison**: Daily reported AGMARKNET mandi prices for **Red Onion**, **Soybean** (mapped to official `Soyabean` spelling), and **Pomegranate**, with State, District, and Market filters, pagination, refresh, and arrival date / last-fetched transparency notices.
- **Profit Comparison Engine**: Multi-mandi ranking using exact formulas:
  - `Gross Revenue = Quantity × Modal Price`
  - `Total Expenses = Transportation + Mandi Charges + Labour/Hamali + Other Expenses`
  - `Net Profit = Gross Revenue − Total Expenses`
  - `Profit Per Quintal = Net Profit / Quantity`
- **Transportation Cost Estimator**: Manual road distance (`km`) and rate (`₹/km`) calculator with a shared default rate helper, automatic `Estimated` calculation, anytime manual override (`Manual` badge), and `Reset to Estimate` recovery — with no guessed or hardcoded distances.
- **Profit History Snapshots**: Save, list, inspect detailed market-wise breakdowns, and delete point-in-time profit analyses (protected against accidental duplicate saves within 10 seconds).
- **Farmer Profile & Settings**: View and update personal details, village/district/state, and preferred language (`English` / `Marathi`).
- **Complete English & Marathi Support**: Centralized translation files (`en.json` and `mr.json`, 433 matched keys each) covering navigation, forms, tables, validation, empty states, loading states, errors, and toasts, using `Noto Sans Devanagari` for consistent Marathi typography.
- **Responsive Design**: Single React application adapting cleanly across desktop and mobile viewports using Tailwind CSS breakpoints.

---

## Technology Stack

### Frontend (`frontend/`)
- **React** `^19.3.1` + **Vite** `^8.4.3` (JavaScript / JSX)
- **React Router DOM** `^7.18.8`
- **Tailwind CSS** `^3.4.19` + `@tailwindcss/forms` + PostCSS + Autoprefixer
- **oxlint** `^1.97.0` for linting
- **Google Fonts**: Plus Jakarta Sans, Inter, JetBrains Mono, Noto Sans Devanagari, Material Symbols Outlined

### Backend (`backend/`)
- **Node.js** (ES Modules) + **Express** `^5.3.0`
- **MongoDB Atlas** + **Mongoose** `^9.13.6`
- **bcryptjs** `^3.0.3` (password hashing)
- **jsonwebtoken** `^9.0.3` (JWT authentication)
- **dotenv** `^18.0.10` & **cors** `^2.8.6`
- **nodemon** `^3.1.14` (development)

### External Data Source
- **AGMARKNET Daily Mandi Prices** via [data.gov.in](https://data.gov.in) (Resource ID: `9ef84268-d588-465a-a308-a864a43d0070`)

---

## System Architecture

```mermaid
flowchart LR
  Farmer["Farmer (Desktop / Mobile Browser)"] --> Frontend["React + Vite + Tailwind CSS\n(Port 5173)"]
  Frontend -->|"/api proxy (dev) or VITE_API_URL"| Backend["Node.js + Express REST API\n(Port 5000)"]
  Backend --> Auth["JWT + bcryptjs Middleware"]
  Backend --> Mongo["MongoDB Atlas\n(Farmers, Products, ProfitHistory)"]
  Backend --> Cache["15-min In-Memory Cache"]
  Cache --> Agmarknet["Government of India\nAGMARKNET / data.gov.in API"]
```

- All secrets (`MONGO_URI`, `JWT_SECRET`, `DATA_GOV_IN_API_KEY`) stay strictly on the Express backend and are never exposed to the React frontend.
- Protected endpoints verify `Authorization: Bearer <token>` and enforce owner-only access on products, profiles, and profit history records.

---

## Project Folder Structure

```text
AgriProfit/
├── backend/
│   ├── config/
│   │   └── db.js                      # MongoDB Atlas connection (Mongoose)
│   ├── controllers/                   # Request handlers (auth, farmer, product, marketPrice, profit, profitHistory)
│   ├── middleware/
│   │   ├── authMiddleware.js          # Bearer JWT verification
│   │   └── errorMiddleware.js         # 404 & centralized error handler
│   ├── models/
│   │   ├── Farmer.js                  # Farmer account & language preference schema
│   │   ├── Product.js                 # Farmer crop listing schema
│   │   └── ProfitHistory.js           # Immutable point-in-time profit snapshot schema
│   ├── routes/                        # Express API route definitions
│   ├── services/
│   │   ├── marketPriceService.js      # AGMARKNET API client, normalization & 15-min cache
│   │   └── profitService.js           # Profit & transport estimator calculation engine
│   ├── .env.example                   # Backend environment template (placeholders only)
│   ├── .gitignore
│   ├── package.json
│   └── server.js                      # Express app entry point
├── frontend/
│   ├── public/                        # Static favicon & SVG assets
│   ├── src/
│   │   ├── assets/images/             # Locally bundled crop photography (red-onion, soyabean, pomegranate)
│   │   ├── components/
│   │   │   ├── layout/                # PublicNavbar, PublicFooter, AuthHeader, PortalLayout
│   │   │   └── ui/                    # Reusable Button, Badge, FormField, EmptyState, Toast, ConfirmDialog, etc.
│   │   ├── context/
│   │   │   ├── AppContext.jsx         # Auth session, products CRUD, toasts
│   │   │   └── LanguageContext.jsx    # EN/MR translation context & profile sync
│   │   ├── data/demoData.js           # Shared state/crop helpers, currency formatting, crop image map
│   │   ├── locales/
│   │   │   ├── en.json                # English translations (433 keys)
│   │   │   └── mr.json                # Marathi translations (433 keys)
│   │   ├── pages/                     # All 9 page views (Landing, Register, Login, Dashboard, Add/Edit Product, Market Prices, Profit Comparison, Profit History, Profile)
│   │   ├── utils/                     # API clients & profitCalculator.js
│   │   ├── App.jsx                    # React Router route configuration
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example                   # Optional frontend environment template
│   ├── .gitignore
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.js                 # Dev server proxy (/api -> http://127.0.0.1:5000)
├── *_desktop/ & *_mobile/             # Original UI/UX design reference exports (Google Stitch)
├── agriprofit_design_system.md        # Original AgriProfit design system specification
├── .gitignore                         # Root ignore rules (node_modules, dist, .env, logs, temp files)
└── README.md
```

---

## API Endpoints

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Server & live MongoDB connection status |
| `POST` | `/api/auth/register` | Public | Register a new farmer account |
| `POST` | `/api/auth/login` | Public | Authenticate via mobile/email + password (returns JWT) |
| `GET` | `/api/farmers/profile` | Private | Fetch logged-in farmer profile |
| `PUT` | `/api/farmers/profile` | Private | Update profile & preferred language (`English` / `Marathi`) |
| `POST` | `/api/products` | Private | Create a crop listing |
| `GET` | `/api/products/my-products` | Private | List logged-in farmer's products |
| `GET` | `/api/products/:id` | Private | Fetch a single product (owner only) |
| `PUT` | `/api/products/:id` | Private | Update a product (owner only) |
| `DELETE` | `/api/products/:id` | Private | Delete a product (owner only) |
| `GET` | `/api/market-prices` | Public | Query live AGMARKNET mandi prices (`commodity`, `state`, `district`, `market`, `limit`, `offset`) |
| `POST` | `/api/profit/calculate` | Public | Calculate ranked net profits from live AGMARKNET prices and farmer expenses |
| `POST` | `/api/profit-history` | Private | Save an immutable profit comparison snapshot |
| `GET` | `/api/profit-history` | Private | List logged-in farmer's saved analyses |
| `GET` | `/api/profit-history/:id` | Private | View detailed saved analysis snapshot (owner only) |
| `DELETE` | `/api/profit-history/:id` | Private | Delete a saved analysis snapshot (owner only) |

---

## Installation Instructions

### Prerequisites
- **Node.js** 18+ (LTS recommended; tested with Node 24)
- **npm** 9+
- A **MongoDB Atlas** cluster (free M0 tier works)
- A free personal API key from **[data.gov.in](https://data.gov.in)** for the AGMARKNET daily mandi dataset (`9ef84268-d588-465a-a308-a864a43d0070`)

### 1. Clone the repository
```bash
git clone <your-github-repo-url>
cd <repo-folder>
```

### 2. Install backend dependencies
```bash
cd backend
npm install
```

### 3. Install frontend dependencies
```bash
cd ../frontend
npm install
```

---

## Environment Configuration

Never commit real `.env` files or secrets to GitHub. Copy the provided `.env.example` templates and fill in your own values locally.

### Backend (`backend/.env`)
```bash
cp backend/.env.example backend/.env
```
Configure these variables inside `backend/.env`:

| Variable | Description |
| :--- | :--- |
| `PORT` | Backend server port (default: `5000`) |
| `NODE_ENV` | `development` or `production` |
| `MONGO_URI` | MongoDB Atlas connection string pointing to the `agriprofit` database |
| `JWT_SECRET` | Strong random secret (generate with `node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"`) |
| `DATA_GOV_IN_API_KEY` | Your personal `data.gov.in` API key |
| `CLIENT_URL` | Allowed frontend CORS origin (default: `http://127.0.0.1:5173`) |

### Frontend (`frontend/.env` — optional)
```bash
cp frontend/.env.example frontend/.env
```
Leave `VITE_API_URL` empty during local development so Vite proxies `/api` requests to `http://127.0.0.1:5000`. Set `VITE_API_URL` only when deploying the frontend and backend on separate origins.

---

## How to Run Locally

Open **two terminal windows** from the project root.

### Terminal 1 — Start the Backend
```bash
cd backend
npm run dev
```
*(Or `npm start` to run without `nodemon`.)*

Verify the backend and MongoDB connection:
```bash
curl http://127.0.0.1:5000/api/health
```
You should receive HTTP `200` with `"success": true` and `"connected"` database status.

### Terminal 2 — Start the Frontend
```bash
cd frontend
npm run dev
```
Open the URL printed by Vite in your browser (typically `http://127.0.0.1:5173/`).

### Frontend Lint & Production Build
```bash
cd frontend
npm run lint
npm run build
npm run preview
```

---

## Data Transparency & Known Notes

- **Daily Reported Prices, Not Tick-by-Tick Live Prices**: Market prices come directly from the Government of India's `AGMARKNET - data.gov.in` daily dataset and display the reported **arrival date** and **last fetched** timestamp. AgriProfit never substitutes fake or demo market prices when the API is unavailable.
- **Upstream Latency Note**: `api.data.gov.in` occasionally takes 10–26 seconds on uncached queries, which can exceed the backend's current 15-second abort timeout (`AbortSignal.timeout(15000)` in `backend/services/marketPriceService.js`). Timed-out requests safely return HTTP `502` with a retry message; cached requests (15-minute TTL) respond immediately.
- **Manual Distance Estimation**: Because no external maps API is bundled, road distances in the Transportation Cost Estimator are entered manually by the farmer and clearly distinguished (**Estimated** vs **Manual**).

---

## Future Improvements

- Increase/configure the AGMARKNET request timeout (e.g., 30–35s) and consider stale-while-revalidate caching or scheduled price warming.
- Display saved `Estimated`/`Manual` transport badges and `distanceKm` metadata directly inside the **Profit History** detail view (already persisted in MongoDB).
- Optional integration with a free/open road-routing service (e.g., OpenRouteService/OSRM) for automatic village-to-APMC distance suggestions.
- Support additional Maharashtra crops (e.g., Cotton, Tur/Pigeon Pea, Grapes, Sugarcane) as reported in AGMARKNET.
- Add automated integration/E2E tests (e.g., Vitest + Supertest + Playwright) and CI checks via GitHub Actions.
- Clean up unused starter/reference assets (`frontend/src/assets/images/hero-farmer.jpg`, unused `totalEstimatedProfit` helper in `AppContext.jsx`).
- Resolve remaining non-blocking `oxlint` warnings (`only-export-components` and `set-state-in-effect`).
