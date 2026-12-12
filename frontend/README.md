# TrafficMind AI — Frontend

A React + TypeScript command-center frontend for an intelligent urban traffic management prototype.

## Features
- Dark smart-city operations dashboard
- Traffic volume charts and junction summaries
- Interactive OpenStreetMap map with clickable demo junction markers and a sample corridor
- Signal mode selector (UI/demo only)
- Emergency response and green-corridor views
- Vehicle detection camera placeholder
- Analytics, reports, simulation and settings pages
- React Router, Zustand, TanStack Query, Axios and Socket.IO client
- Responsive desktop/tablet/mobile layout

## Requirements
- Node.js 20+
- npm 10+

## Setup
```bash
npm install
cp .env.example .env
npm run dev
```
Open http://localhost:5173.

## Build and checks
```bash
npm run typecheck
npm run lint
npm run build
npm run preview
```

## Demo mode
`VITE_DEMO_MODE=true` is the default. The dashboard uses clearly illustrative local demo data. The interactive map loads OpenStreetMap tiles and therefore needs an internet connection. It does not connect to real CCTV, live traffic sensors, traffic lights or emergency dispatch systems.

To connect your backend:
1. Set `VITE_DEMO_MODE=false`.
2. Configure `VITE_API_BASE_URL` and `VITE_SOCKET_URL`.
3. Implement the documented `/api/v1` endpoints in the Node.js backend.
4. Configure an authorized camera stream through a secure backend proxy; do not expose RTSP credentials in the browser.
5. Validate all signal recommendations in SUMO before considering any hardware integration.

## Important safety note
This frontend is an operations prototype. Signal control widgets are not connected to physical traffic infrastructure. Real deployments require traffic-authority approval, certified controllers, interlocks, fail-safe timing plans and human oversight.

## Folder guide
- `src/app`: application entry, providers and routes
- `src/components`: reusable UI components
- `src/pages`: feature pages
- `src/services`: API clients
- `src/store`: shared Zustand state
- `src/data`: illustrative demo records
- `src/types`: TypeScript contracts
