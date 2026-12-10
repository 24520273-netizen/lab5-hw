# Step 10 - Dual Interface and Agent Discovery

## Human Interface

The React dashboard provides:

- Evidence Preview with filtering and pagination.
- Read-only Evidence Chat Copilot.
- Appeal Draft Preview with local in-memory storage.

## Chat Copilot

Supported commands:

- help
- telemetry <reelId>
- timeline <reelId>

The Copilot uses deterministic command parsing.
It does not connect to an external LLM.

Chat commands cannot create or approve appeals.

## Agent Interface

Three native WebMCP tools are registered:

1. queryEvidenceTelemetry - Read-only.
2. compareBanTimeline - Read-only.
3. draftCommunityAppeal - Consent-guarded mutation.

Native appeal staging fails closed when trusted
human consent is unavailable.

## Agent Discovery

- /llms.txt
- /robots.txt

Discovery does not grant tool permissions.

## Security

- React escapes untrusted content.
- Chat cannot bypass human consent.
- Synthetic evidence is explicitly labelled.
- No automatic appeal submission is implemented.

## Verification

- 106 automated tests passed.
- ESLint passed.
- Vite production build passed.
- Chrome verification is recorded separately.

## Limitations

- Chat Copilot is a local read-only helper.
- Appeal drafts are lost after page reload.
- Native browser consent is not implemented.
- Simulated consent is not native user approval.
