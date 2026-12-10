# Homework 3 - Task Decomposition

## Project

Multi-Room Real-Time Chat & Production Deploy.

## Progress Tracking

| Step | Task | Deliverables | Status | Commit |
|---|---|---|---|---|
| 01 | Workspace initialization | React, Express, testing, Git | Done | chore: initialize real-time chat workspace |
| 02 | Architecture and documentation | Rules, contracts, task tracking, audit | In progress | docs: define chat contracts and project rules |
| 03 | React state architecture | Pure reducer, split contexts, room shell | Done | feat: implement split context and room state |
| 04 | Firebase authentication | Google sign-in, sign-out, auth state | Not started | feat: implement modular firebase authentication |
| 05 | Firebase backend guard | Token verification and 401 responses | Not started | feat: add firebase token verification middleware |
| 06 | MongoDB and REST API | Message model, persistence, routes | Not started | feat: implement message persistence and chat api |
| 07 | Change Streams and Pusher | Insert monitoring, broadcast, recovery | Not started | feat: implement change stream message broadcasting |
| 08 | Realtime lifecycle | useRealtimeRoom, subscribe, cleanup | Not started | feat: implement leak-free realtime room hook |
| 09 | Full-stack chat integration | History, room switching, deduplication | Not started | feat: integrate multi-room realtime messaging |
| 10 | Responsive accessibility | Container Queries, drawer, WCAG | Not started | feat: add responsive and accessible chat workspace |
| 11 | Verification and security | Stress tests, WebSocket, Lighthouse | Not started | test: verify realtime lifecycle and security |
| 12 | Production submission | Deployment, screenshots, audit, docs | Not started | docs: finalize deployment and verification evidence |

## Core Acceptance Criteria

### Architecture

- Pure appReducer and immutable state.
- Separate AppStateContext and AppDispatchContext.
- Exactly two chat rooms.
- No stale history response overwrites.
- Stable message IDs and duplicate protection.

### Authentication

- Firebase Modular SDK.
- Google OAuth.
- Backend Firebase Admin token validation.
- Unauthorized POST requests return HTTP 401.
- Sender identity comes from verified claims.

### Persistence and Realtime

- Mongoose 8.
- MongoDB replica set or Atlas.
- MongoDB Change Streams.
- Pusher Channels.
- No duplicate broadcasts from POST routes.
- Strict room isolation.

### WebSocket Lifecycle

- One active WebSocket connection per client.
- No reconnection per message.
- Verify at least 20 consecutive messages.
- Full cleanup on room changes and unmount.
- React StrictMode and rapid switching tested.

### Accessibility

- Container Queries at 600px.
- Responsive room drawer.
- aria-expanded on drawer toggle.
- Accessible keyboard controls.
- Minimum 44px touch targets.
- Minimum 4.5:1 text contrast.
- Lighthouse Accessibility >= 95.

### Submission

- Public frontend URL.
- Working backend deployment.
- Authentication verified in production.
- Realtime integration verified in production.
- Screenshots from real verification.
- Code Contract.
- AI Failure Audit.
- Zero committed secrets.

## Completion Rules

A step becomes Done only after its required verification
has been observed and its Git commit is completed.

Do not move forward when the current step is failing.
