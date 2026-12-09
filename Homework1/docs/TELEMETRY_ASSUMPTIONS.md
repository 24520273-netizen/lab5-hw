# Telemetry Assumptions

## FPS Status Contract

- NOMINAL: fps >= 59.4
- MARGINAL: 55 <= fps < 59.4
- DESYNC: fps < 55
- UNAVAILABLE: invalid or missing FPS

## Synthetic Regional Variance

Formula:

zoneDelta = verticalRecoilDeg - zoneBaselineDeg

Synthetic baselines:
- GLOBAL: 14.2 degrees
- SEA: 14.0 degrees
- EU: 14.4 degrees
- NA: 14.1 degrees

These reference values are invented solely for testing
and demonstration. They are not tournament measurements.

Unknown zones or invalid recoil values produce N/A.

## Data Integrity

- Do not describe synthetic telemetry as measured evidence.
- Do not infer misconduct from the status badge.
- Verify source metadata before using real-world claims.
- Measured playback performance must be tested separately.
