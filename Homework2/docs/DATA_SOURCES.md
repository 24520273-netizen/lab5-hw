# Evidence Data Sources - Homework 2

## Dataset

Step 04 uses four static synthetic evidence fixtures.

Players:
- Himass
- TanVuu

Tournament stages:
- Final
- Semi-final
- Group

Fields:
- Stable reel ID
- FPS and frame delta
- Vertical recoil angle
- Sync offset
- Handcam timestamp
- Simulated ban-log timestamp
- Source provenance

## Verification Status

All records have source.kind = synthetic and verified = false.

Every timestamp and telemetry measurement was constructed
for software testing and demonstration.

The simulated ban events do not represent official server
ban records, real disciplinary actions or proven misconduct.

No real handcam footage has been verified or attached.

## Storage

The read-only dataset is held in server/data/evidenceFixtures.js.

MongoDB persistence is not required for these Step 04
read operations. Persistent appeal staging will be addressed
in Step 08.

## API

GET /api/v2/reels
GET /api/v2/reels/:id/telemetry
GET /api/v2/reels/:id/timeline

## Limitations

Client-side filtering operates on the records loaded
for the current demonstration dataset.

The timeline difference is a calculation between
simulated timestamps, not an independently verified
synchronization discrepancy.

Read-only rate limiting is scheduled for Step 07.
