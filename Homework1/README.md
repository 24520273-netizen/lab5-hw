# Telemetry Reels Archive — Lab 5 Homework 1

Full-stack Telemetry Reels Platform developed for Web Application Development at UIT.

## Technology Stack
- Frontend: React 19, Vite, JavaScript, Native CSS
- Backend: Express 5, Mongoose 8, MongoDB
- Testing: Vitest, Testing Library, Supertest, Lighthouse

## Features
- Vertical reels feed with CSS scroll snapping
- IntersectionObserver autoplay at 75% visibility
- Accessible playback controls
- Recoil Telemetry HUD and FPS status badges
- Player and tournament-stage filtering
- Pure reducer and split React contexts
- CSS marquee with reduced-motion support
- MongoDB evidence archive
- Idempotent endorsement using atomic $inc and transactions
- Compound unique index for duplicate prevention

## Setup

Open Homework1 in PowerShell.

Install dependencies:

npm.cmd ci

Copy .env.example to .env and configure MongoDB and DEMO_SESSION_SECRET.

Start the local MongoDB replica set lab5rs on port 27018.

Seed data:

npm.cmd run seed

Start backend:

npm.cmd run server

Start frontend in another terminal:

npm.cmd run dev

## API Contracts
- GET /api/v2/reels
- PATCH /api/v2/reels/:id/endorse
- POST /api/v2/reels/:id/signatures

HTTP 200: success
HTTP 400: invalid input
HTTP 404: reel not found
HTTP 409: duplicate endorsement

## Testing
npm.cmd test
npm.cmd run lint
npm.cmd run build

Concurrency:
npm.cmd test -- server/tests/concurrency.test.js

## Architecture
- React state: pure appReducer and separate state/dispatch contexts
- Filtering: derived data with useMemo
- Network: fetch with AbortController cleanup
- Playback: IntersectionObserver lifecycle and autoplay error handling
- Backend: Express routes and shared endorsement service
- Persistence: Mongoose schemas, indexes and MongoDB transactions

## Data Limitations
The included evidence dataset and telemetry are synthetic.
MDN CC0 flower video is used only for playback demonstration.
It is not esports handcam footage or verified gameplay evidence.
Continuous 60fps playback has not been independently measured.

Anonymous voter identity is a demonstration mechanism,
not production authentication.

## Documentation
- CODE_CONTRACTS.md
- project-rules.md
- TASK_DECOMPOSITION.md
- AI_FAILURE_AUDIT.md
- TEST_EVIDENCE.md
- PERFORMANCE_RESULTS.md
- docs/DATA_SOURCES.md
- docs/TELEMETRY_ASSUMPTIONS.md
- docs/ENDORSEMENT_SECURITY.md
- docs/evidence/

Never commit .env, private keys or credentials.
