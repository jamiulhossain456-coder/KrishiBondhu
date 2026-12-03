# KrishiBondhu (কৃষিবন্ধু)

KrishiBondhu is a responsive, bilingual agritech frontend for farmers in Bangladesh. It is built with Vite, React, and TypeScript and runs entirely in the browser. No backend server, database, or API key is required.

## Project Overview

- **Interactive 3D hero globe** rendered with Three.js.
- **Agri-weather widget** that reacts to current and forecast weather conditions, using live forecasts from the public Open-Meteo API.
- **Interactive seasonal earnings and crop comparison graphs** for exploring sample crop data.
- **Auto-sliding market hub rate marquee** with sample regional market prices.
- **Crop Doctor** with local sample diagnoses and treatment guidance.
- **Input credit, agricultural loans, quality grading, and crop marketplaces** presented as local demo flows.
- **Bilingual interface** in English and Bangla.

Weather forecasts are fetched directly from `api.open-meteo.com`; no API key is needed. User profiles and demo state—such as preferences, applications, listings, and orders—are stored in the browser's `localStorage`. Market prices and transactions are illustrative demo data.

## Quick Start

Requirements: Node.js 20+ and npm.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite in your terminal.

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server. |
| `npm run build` | Run the TypeScript project build and create a production bundle in `dist/`. |
| `npm run preview` | Preview the production bundle locally. |

There is currently no lint script configured in `package.json`.

## Project Structure

```text
src/
  components/   Reusable UI, weather, market, and 3D components
  data/         Sample market data
  lib/          Browser-side authentication and demo data utilities
  pages/        Application views
  services/     Open-Meteo weather client
public/         Static images and 3D assets
```

To create and preview a production build:

```bash
npm run build
npm run preview
```
