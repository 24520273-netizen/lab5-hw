# Code Contracts

## C01 - Pure Reducer

Input: current state and action.
Output: next state.

Acceptance criteria:
- Never mutate the original state.
- Never perform side effects.
- Return the existing state for unknown actions.
- Handle player, stage and evidence state updates.

## C02 - Split Context

- AppStateContext exposes application state.
- AppDispatchContext exposes dispatch.
- AppProvider uses useReducer.
- Dispatch-only consumers must not re-render solely
  because the state context changes.

## C03 - Derived Filtering

- Filter evidence by player and tournament stage.
- Support combined filters.
- Support All as the default filter.
- Compute filtered results during rendering or useMemo.
- Never store filtered results in redundant state.
- Use stable _id keys.

## C04 - Vertical Reels

- Container height: 100dvh.
- Vertical mandatory scroll snapping.
- Video width and height: 100%.
- Video object-fit: cover.
- IntersectionObserver threshold: 0.75.
- Play at visibility >= 75%.
- Pause at visibility < 75%.
- Catch rejected play promises.
- Disconnect observers on cleanup.

## C05 - Telemetry HUD

Inputs:
- telemetry.fps
- telemetry.verticalRecoilDeg
- telemetry.syncOffsetMs
- zone

FPS classification:
- NOMINAL: fps >= 59.4.
- MARGINAL: fps >= 55 and fps < 59.4.
- DESYNC: fps < 55.

Regional variance:
- Use calcZoneDelta(verticalRecoilDeg, zone).
- Memoize with dependencies [verticalRecoilDeg, zone].
- Document the selected formula and synthetic baselines.

## C06 - CSS Marquee

- Use native CSS keyframes.
- Start: translate3d(0, 0, 0).
- End: translate3d(-50%, 0, 0).
- Disable animation for reduced motion.

## C07 - EvidenceReel Model

- title: required trimmed string.
- videoUrl: required string.
- fps: required number, default 60.
- verticalRecoilDeg: required number.
- endorsements: number, default 0, minimum 0.
- Include player, stage, zone and source metadata.
- Include syncOffsetMs.
- Enable timestamps.
- Index: { createdAt: -1, endorsements: -1 }.

## C08 - AppealSignature Model

- reelId: required evidence reference.
- voterHash: required string.
- Unique compound index: { reelId: 1, voterHash: 1 }.
- voterHash = sha256(req.ip + req.user.uid).
- Do not trust client-supplied UID.

## C09 - Evidence API

GET /api/v2/reels

- HTTP 200: evidence list.
- HTTP 500: unexpected server failure.
- Never expose internal secrets.

## C10 - Atomic Endorsement

Supported routes:
- PATCH /api/v2/reels/:id/endorse
- POST /api/v2/reels/:id/signatures

Both routes share one endorsement service.

- HTTP 200: successful endorsement.
- HTTP 400: invalid input.
- HTTP 404: reel not found.
- HTTP 409: duplicate signature.
- HTTP 500: unexpected server failure.

Implementation constraints:
- Insert unique signature.
- Increment endorsements using atomic $inc.
- Use a transaction for database consistency.
- Roll back both operations on failure.
- Never increment for duplicate signatures.

## C11 - Concurrency

- 20 concurrent requests from one voter:
  1 success, 19 conflicts, counter increases by 1.
- 20 concurrent requests from distinct voters:
  20 successes, counter increases by 20.
- One voter can endorse different reels.
- Duplicate protection applies across both routes.
- Signature count must match the counter baseline.

## C12 - Frontend Integration

- Fetch evidence from the real backend.
- Cancel obsolete requests using AbortController.
- Handle loading, empty and error states.
- Update endorsement count from the server response.
- Never increment the counter on HTTP 409.

## C13 - Accessibility and Performance

- Semantic HTML and keyboard navigation.
- Accessible playback controls.
- Visible focus indicators.
- Touch targets >= 44x44px.
- Text contrast >= 4.5:1.
- Responsive layout without horizontal overflow.
- Lighthouse Accessibility >= 95 target.
- CLS target: 0.
- Record actual performance measurements.
