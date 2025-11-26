# Project Context: Next.js Weather Dashboard

## Project Overview
This is a **Next.js 16** application using **React 19**, built with the **App Router** architecture. It is a weather dashboard featuring an interactive map of China (`ChinaMap.tsx`) and weather data visualization (`WeatherCard.tsx`, `TemperatureChart.tsx`).

The project uses **TypeScript**, **Tailwind CSS v4** for styling, and integrates with **OpenWeather API** and **AMap (AutoNavi)**.

## Key Technologies
- **Framework:** Next.js 16 (App Router)
- **UI Library:** React 19
- **Language:** TypeScript (Strict mode)
- **Styling:** Tailwind CSS v4 (`@tailwindcss/postcss`)
- **Maps:** AMap (高德地图) JS API
- **Data Fetching:** Native `fetch` API with custom timeouts and error handling

## Building and Running

### Prerequisites
- Node.js (version compatible with Next.js 16)
- npm

### Commands
- **Install Dependencies:** `npm install`
- **Start Development Server:** `npm run dev` (Runs on http://localhost:3000)
- **Build for Production:** `npm run build`
- **Start Production Server:** `npm run start`
- **Lint Code:** `npm run lint`

## Configuration & Environment

### Environment Variables
The application relies on the following environment variables. Create a `.env.local` file based on `.env.local.example`.

- `NEXT_PUBLIC_AMAP_KEY`: API Key for AMap (Client-side). **Required** for the map component to function correctly.
- `OPENWEATHER_API_KEY`: API Key for OpenWeather (Server-side). Used in `app/api/weather/route.ts`.

### Fallback Mechanisms
- **Weather API:** If `OPENWEATHER_API_KEY` is missing or invalid, the API route (`/api/weather`) returns mock data to ensure the UI remains functional during development.
- **Map Component:** If the AMap key is invalid, the application attempts to degrade gracefully (or shows an error/fallback map).

## Development Conventions

### 1. Architecture & Routing
- Uses **Next.js App Router**.
- **Routes:**
  - `/`: Main dashboard (`app/page.tsx`).
  - `/api/weather`: API route for fetching weather data.
- **Components:** Located in `components/`.
- **Layout:** Global layout in `app/layout.tsx`.

### 2. TypeScript & Types
- **Location:** All type definitions are centralized in the `types/` directory.
  - `types/weather.ts`: Weather data models.
  - `types/map.ts`: Map and geography types.
  - `types/index.ts`: Central exports.
- **Convention:** Use PascalCase for interfaces. Import specific types from their domain files or the central index.

### 3. Styling
- **Tailwind CSS v4:** Used for all styling.
- **Dark Mode:** Supported via `prefers-color-scheme` and Tailwind classes (`dark:`).
- **Global Styles:** Defined in `app/globals.css`.

### 4. Logging
- **Strict Rule:** Do **NOT** use `console.log`, `console.error`, etc., directly in production code.
- **Utility:** Use the custom logger provided in `@/lib/logger`.
  - Import: `import logger from '@/lib/logger';`
  - Usage: `logger.info(...)`, `logger.error(...)`, `logger.apiRequest(...)`.

### 5. Data Fetching
- API calls should be made from Server Components or API Routes where possible to protect secrets.
- Client-side fetching (e.g., in `app/page.tsx`) calls the internal API route (`/api/weather`) rather than external APIs directly.
