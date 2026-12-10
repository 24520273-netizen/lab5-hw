# Read-only Rate Limiting

## Scope

The following endpoints share one request budget:

- GET /api/v2/reels/:id/telemetry
- GET /api/v2/reels/:id/timeline

## Policy

- Limit: 100 requests per 60 seconds.
- Identity: Express req.ip.
- Algorithm: Per-IP fixed window.
- Exceeded limit: HTTP 429 with Retry-After.
- The reels list endpoint is outside this budget.

## Security

Rate limiting is enforced by Express, not only WebMCP.

The local demo does not trust client-supplied
X-Forwarded-For headers.

## Limitations

The counter is stored in process memory.
This implementation is intended for a single Express instance.
Production deployments would require shared storage.

## Verification

- First 100 read-only requests succeed.
- Request 101 returns HTTP 429.
- The window resets after 60 seconds.
- The WebMCP tool handles HTTP 429 as rate_limited.

Tests:
- server/tests/readOnlyRateLimit.test.js
- src/tests/timelineTool.test.js
