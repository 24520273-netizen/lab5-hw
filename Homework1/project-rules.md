# Project Rules

## Scope
- Implement Lab 5 Homework 1 only.
- Do not implement Homework 2 or Homework 3 features.

## Technology Stack
- React 19, Vite, JavaScript and native CSS.
- Express 5, Mongoose 8 and MongoDB.
- Vitest, Testing Library and Supertest.

## Development Workflow
- Follow Contract -> Fail Test -> Implement -> Refactor.
- Write failing tests before implementing features.
- Verify tests, lint and build before committing.
- Maintain meaningful atomic commits.

## React Architecture
- Use a pure reducer without state mutation.
- Separate state and dispatch contexts.
- Compute derived data during rendering or with useMemo.
- Do not store redundant derived state.
- Use stable document IDs as React keys.
- Cancel obsolete fetch requests with AbortController.

## Reels Experience
- Use native CSS scroll snapping and 100dvh.
- Use IntersectionObserver with threshold 0.75.
- Handle autoplay promise rejection.
- Pause videos outside the visibility threshold.
- Disconnect observers during cleanup.
- Respect reduced motion preferences.

## Backend and Concurrency
- Use async/await and Mongoose 8 APIs.
- Enforce a compound unique signature index.
- Increment endorsements using atomic $inc.
- Return HTTP 409 for duplicate endorsements.
- Maintain consistency between signatures and counters.
- Never use read-modify-write counters.

## Security
- Never commit credentials, private keys or .env files.
- Do not trust client-supplied voter identities.
- Keep server secrets outside frontend environment variables.

## Accessibility
- Follow WCAG 2.2 AA.
- Support keyboard navigation and visible focus.
- Maintain 44x44px touch targets.
- Target Lighthouse Accessibility >= 95.

## Data Integrity
- Clearly distinguish verified and synthetic data.
- Document data sources.
- Never fabricate test results or telemetry measurements.

## AI Accountability
- Record actual AI failures and root causes.
- Document corrected code and verification results.
- Do not fabricate AI failure records.
