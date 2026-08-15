# 🛡️ Sahi Raah (सही राह) — SafeRoute India

<div align="center">

[![React](https://img.shields.io/badge/React-19.2-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://reactjs.org/)
[![Vite](https://img.shields.io/badge/Vite-8.2-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Express](https://img.shields.io/badge/Express-5.2-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![SQLite](https://img.shields.io/badge/SQLite-3-003B57?style=for-the-badge&logo=sqlite&logoColor=white)](https://www.sqlite.org/)
[![Leaflet](https://img.shields.io/badge/Leaflet-1.9-199900?style=for-the-badge&logo=leaflet&logoColor=white)](https://leafletjs.com/)
[![License](https://img.shields.io/badge/License-MIT-blue.svg?style=for-the-badge)](LICENSE)

**An intelligent, interactive travel safety intelligence platform for India featuring full district choropleth mapping, customizable multi-pillar risk scoring, and a tactile claymorphic UI.**

[Key Features](#-key-features) • [Architecture](#-architecture) • [Getting Started](#-getting-started) • [Data Methodology](#-data-methodology--sources) • [API Reference](#-api-reference)

</div>

---

## 🌟 Overview

**Sahi Raah** (SafeRoute India) aggregates and standardizes public district-level datasets across India to provide travelers, researchers, and commuters with actionable safety assessments. Unlike traditional point markers, **Sahi Raah** renders a high-performance **594-district GeoJSON choropleth map** calibrated with real data indicators across **756 administrative districts**.

The user interface is crafted using an eye-comfort **Claymorphism** design system with deep midnight slate anchors, soft 3D puffy cards, and calibrated safety status indicators.

---

## ✨ Key Features

- 🗺️ **Full-India District Choropleth Map**: Real boundary polygons for all 594 Indian districts with smooth hover tooltips and interactive selection.
- ⚖️ **Dynamic Multi-Pillar Scoring Model**: Real-time recalculation of composite safety scores via interactive sliders for:
  - **Crime Safety Index** (NCRB Cognizable IPC Offences)
  - **Healthcare Infrastructure** (Hospital Beds per Capita)
  - **Natural Hazard Resilience** (Seismic, Flood, and Cyclone Vulnerabilities)
- 📋 **Comprehensive District Reports**: In-depth inspection panel with travel advisories, sub-score breakdowns, and raw demographic metrics.
- 🔍 **Live Nominatim Geocoding**: Search any Indian city, town, or district with automatic map navigation and zoom bounding.
- 📍 **State/UT Quick Filter**: Filter and inspect ranked districts across all 28 states and 8 Union Territories.
- ✈️ **Multi-City Trip Evaluator**: Compare up to 6 destinations side-by-side in a comparative safety matrix before traveling.
- 🎨 **Safety-Calibrated Claymorphism UI**: Ergonomic matte-slate background, tactile double-shadow depth, and high-contrast dark-glass indicators.

---

## 🏗️ Architecture & Project Structure

```
Sahi-Raah/
├── api/
│   └── routes.js             # Express REST API routes for safety data & search
├── db/
│   ├── safety.db             # SQLite database containing 756 district records
│   ├── schema.sql            # Table definitions and scoring indices
│   ├── seed.js               # Initial seeding engine
│   └── ingest/
│       ├── ingest_real.js    # Data ingestion pipeline for NCRB 2011 IPC CSV
│       ├── ncrb_ipc_2011.csv # Raw NCRB district crime dataset (792 rows)
│       └── verify.js         # Integrity verification script
├── frontend/
│   ├── public/
│   │   ├── india_districts_simple.geojson  # Optimized district boundaries (2.1MB)
│   │   ├── favicon.svg
│   │   └── icons.svg
│   ├── src/
│   │   ├── components/
│   │   │   ├── MapView.jsx         # Leaflet GeoJSON choropleth renderer
│   │   │   ├── DistrictPanel.jsx   # Tactile safety report & advisory panel
│   │   │   ├── WeightSliders.jsx   # Pillar weight customization controls
│   │   │   ├── SearchBar.jsx       # Geocoding autocomplete component
│   │   │   └── TripPlanner.jsx     # Multi-destination comparison table
│   │   ├── hooks/
│   │   │   ├── useDistrictData.js  # District data fetching & recalculation hook
│   │   │   └── useGeocode.js       # Nominatim OpenStreetMap search hook
│   │   ├── App.jsx                 # Main application shell & tab navigation
│   │   └── index.css               # Claymorphic design system tokens
│   ├── package.json
│   └── vite.config.js              # Vite bundler with API proxy config
├── server.js                 # Express backend server (Port 3001)
├── simplify_geojson.js       # Node utility for coordinate compression
├── package.json              # Root project dependencies & runner scripts
└── README.md
```

---

## 📊 Data Methodology & Sources

SafeRoute India computes a composite **Safety Index ($S$)** ranging from `0` (Higher Risk) to `100` (Lower Risk) using min-max normalized metrics:

$$S = w_{\text{crime}} \cdot S_{\text{crime}} + w_{\text{health}} \cdot S_{\text{health}} + w_{\text{disaster}} \cdot S_{\text{disaster}}$$

### Data Sources

| Pillar | Official Source | Metric & Description |
|---|---|---|
| **Crime** | **NCRB (National Crime Records Bureau)** | District-wise total cognizable IPC offences normalized per 100,000 population. |
| **Healthcare** | **Ministry of Health & Family Welfare (MoHFW)** | Government hospital bed availability per 1,000 population (state-level baseline). |
| **Disasters** | **NDMA & Bureau of Indian Standards (BIS)** | Composite risk index combining BIS Seismic Zones (II–V), NDMA Flood Hazard Zones, and IMD Cyclone Vulnerability. |

> **⚠️ Note on Crime Data**: Reported crime rates reflect official police registrations. Highly urbanized areas often exhibit higher reported crime rates due to greater police reporting infrastructure.

---

## 🚀 Getting Started

### Prerequisites
- **Node.js**: v18.0.0 or later
- **npm**: v9.0.0 or later

### 1. Clone the Repository
```bash
git clone https://github.com/YogirajXD/Sahi-Raah.git
cd Sahi-Raah
```

### 2. Install Dependencies
```bash
# Install root backend dependencies
npm install

# Install frontend dependencies
cd frontend
npm install
cd ..
```

### 3. (Optional) Re-ingest or Seed Data
```bash
# Ingest raw NCRB dataset and compute scores
node db/ingest/ingest_real.js
```

### 4. Run the Application
In your terminal, launch both backend and frontend:

```bash
# Terminal 1: Start Backend API (runs on port 3001)
npm run dev

# Terminal 2: Start Vite Frontend (runs on port 5173)
cd frontend
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## 🔌 API Reference

The backend exposes lightweight, performant REST endpoints:

### `GET /api/districts`
Returns all scored districts with normalized composite and pillar scores.
- **Query Params**:
  - `state` *(optional)*: Filter by state name (e.g. `?state=Rajasthan`)
  - `w_crime` *(optional, default 0.4)*: Custom crime weight (0.0 to 1.0)
  - `w_health` *(optional, default 0.3)*: Custom healthcare weight (0.0 to 1.0)
  - `w_disaster` *(optional, default 0.3)*: Custom disaster weight (0.0 to 1.0)

### `GET /api/districts/:id`
Fetch comprehensive metrics and raw parameters for a single district.

### `GET /api/search?q=:query`
Search districts by name prefix or fuzzy substring.

---

## 🎨 Claymorphism Design System

The visual theme leverages tactile depth principles without high-glare eye strain:

- **Surface Tokens**: `--bg-base: #e9eff6`, `--bg-surface: #f3f7fb`, `--bg-header: #0f172a`
- **Safety Rating Palette**:
  - 🟢 **Safe / Low Risk (≥75)**: `#059669`
  - 🔵 **Good Safety (60–74)**: `#0d9488`
  - 🟡 **Moderate Caution (45–59)**: `#d97706`
  - 🟠 **Watch Advisory (30–44)**: `#ea580c`
  - 🔴 **High Risk Advisory (<30)**: `#dc2626`
- **Puffy Depth**: Multi-layered solid drop shadows (`0 5px 0 #cbd5e1, 0 10px 22px rgba(...)`) with springy hover transitions.

---


## 📜 License

This project is licensed under the **MIT License** — feel free to use, modify, and distribute with attribution.
