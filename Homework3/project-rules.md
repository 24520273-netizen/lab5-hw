# Homework 3 - Project Rules

## Scope

Build the Multi-Room Real-Time Chat and Production Deploy application.

The application has exactly two rooms:

- Community Appeal Hub
- Hen Ho Nhung Khong Yeu

Do not reimplement Homework 1 or Homework 2.

## Development Workflow

Follow Contract -> RED -> GREEN -> Refactor -> Verify -> Commit.

1. Define acceptance criteria before implementation.
2. Write a failing test.
3. Confirm the RED result.
4. Implement the minimum code needed.
5. Confirm the GREEN result.
6. Refactor while preserving passing tests.
7. Run lint, build, and relevant verification.
8. Review staged files and commit.

Do not claim PASS without observed evidence.

## Environment

- Windows
- VS Code
- PowerShell
- Node.js
- React 19
- Vite
- Express 5
- Mongoose 8
- MongoDB replica set or Atlas
- Firebase Modular SDK
- Firebase Admin SDK
- Pusher Channels

Use npm.cmd instead of npm in PowerShell.

Verify the working directory before file operations.

Use single-quoted PowerShell here-strings when writing code.

All source code, UI labels, documentation, and commit messages
must use English.

## React Architecture

- Use a pure appReducer.
- Use useReducer.
- Separate AppStateContext and AppDispatchContext.
- Never mutate reducer state.
- Keep side effects outside the reducer.
- Use stable message IDs for React keys.
- Avoid redundant derived state.
- Use AbortController for history requests.
- Prevent stale room responses from overwriting active-room data.

## Authentication and Security

- Authenticate users with Firebase Google OAuth.
- Verify Firebase ID tokens on the backend.
- Do not trust sender identity supplied by the client.
- Only authenticated users may post messages.
- Validate room IDs and message bodies.
- Render untrusted text safely.
- Never commit credentials or private keys.

## Real-Time Lifecycle

- Use MongoDB Change Streams to detect inserted messages.
- Broadcast through Pusher.
- Use one active WebSocket connection per client.
- Do not reconnect for every message.
- Do not include messages in the realtime effect dependencies.
- Clean up listeners, subscriptions, and connections.
- Prevent duplicate messages and cross-room events.

## Testing

Use Vitest, Testing Library, Supertest, and Chrome DevTools.

Test reducer behavior, authentication, backend authorization,
MongoDB persistence, Change Streams, Pusher lifecycle,
room switching, race conditions, and accessibility.

Mock tests do not replace real-service integration tests.

Verify at least 20 consecutive messages without WebSocket leaks.

## Accessibility

- Use semantic HTML.
- Provide accessible names.
- Support keyboard navigation.
- Maintain visible focus indicators.
- Support touch targets of at least 44 by 44 pixels.
- Maintain text contrast of at least 4.5:1.
- Use CSS Container Queries.
- Target Lighthouse Accessibility >= 95.

## Deployment

Deploy a working frontend and long-running backend.

Verify Firebase authentication, MongoDB Change Streams,
Pusher messaging, CORS, HTTPS, and room isolation in production.

Never claim successful deployment without live verification.

## Git Rules

- Aim for 12 meaningful commits.
- Stage only intended Homework3 files.
- Review git diff before committing.
- Keep .env, private keys, and node_modules untracked.
- Do not push to GitHub without explicit authorization.

## AI Failure Audit

Record only observed failures.

Every entry must distinguish:

- Original instruction or context
- Observed error
- Root cause
- Correction
- Verification evidence

Do not invent errors, screenshots, or performance results.
