# Homework 2 - Code Contract

Project: UIT-S3T Evidence Telemetry System

Status: Design contract. Features are not implemented merely
because they appear in this document.

## Requirements and Verification

| Requirement / Code Contract | Implementation / Verification |
|---|---|
| React architecture | Pure appReducer, useReducer, split state and dispatch contexts. Test purity and immutable updates in Step 03. |
| Derived state | Compute filters and pagination from current data, not redundant effects. Test in Step 03. |
| Fetch lifecycle | Use AbortController and cleanup. Test cancellation and unmount in Step 04. |
| Evidence records | Stable reel IDs, player, stage, FPS, vertical recoil, sync offset, handcam times, ban events and source metadata. Implemented with synthetic fixtures in Step 04. |
| Evidence source integrity | Label synthetic and verified data separately. Never claim demo records are real cheating evidence. Verified with API tests in Step 04. |
| API GET /api/v2/reels | Return a collection with stable IDs, source labels and optional pagination. Verified with Supertest in Step 04. |
| API GET /api/v2/reels/:id/telemetry | Return telemetry details or documented 400/404 responses. Verified with API tests in Step 04. |
| WebMCP registration | Register three imperative tools using document.modelContext.registerTool. Test exact names and one registration per lifecycle in Step 05. |
| Browser compatibility | Do not register through removed navigator.modelContext. Unsupported browsers retain a working human interface. Step 05. |
| Lifecycle cleanup | Pass AbortController.signal to registerTool, abort during cleanup. Verify unmount and React StrictMode. Step 05. |
| Tool execution | Current interface uses execute(input, { signal }). Forward execution cancellation where relevant. Step 05. |
| queryEvidenceTelemetry | Read-only tool with reelId input and fetchTelemetry(reelId). Report FPS, recoil, sync offset and available frame deltas. Implemented and tested in Step 06. |
| compareBanTimeline | Read-only tool with reelId input and queryBanLog(reelId). Compare official and handcam timestamps when available; report uncertainty. Step 07. |
| Read-only annotations | Set annotations.readOnlyHint = true for telemetry and timeline tools. Verify tool definitions and absence of mutations. |
| Read-only rate limit | Enforce 100 requests per minute with a documented identity/scope and HTTP 429 when exceeded. Test boundaries in Step 07. |
| draftCommunityAppeal | Mutating tool with reelId and verifiedData. Validate inputs and require actual consent before stageAppealPayload. Step 08. |
| Mutation annotation | Set annotations.readOnlyHint = false. Annotation is descriptive, not authorization. Test no mutation without consent. |
| Human consent | Fail closed. Rejected, canceled, errored or unavailable consent must not stage an appeal. Step 08. |
| Strict schema validation | JSON Schema object inputs, required fields, length limits and additionalProperties: false. Revalidate at backend boundaries. Steps 06-09. |
| Prompt injection defense | Treat untrusted chat and evidence metadata as data; never execute instructions embedded in content. Security tests in Step 09. |
| XSS defense | React escaped rendering; no dangerouslySetInnerHTML for untrusted content. Test malicious payload handling. |
| Dual-interface UI | Human evidence list, telemetry details, ban comparison, appeal preview and consent statuses. Step 10. |
| Agent discovery | Publish public/llms.txt and public/robots.txt with tools, endpoints, limits and policies. Verify HTTP responses. Step 10. |
| Accessibility | Semantic HTML, keyboard access, labels, focus management, contrast and reduced motion. Lighthouse target >= 95. Step 11. |
| Verification integrity | Separate unit/mock tool testing from actual browser tool registration and execution. Preserve evidence. Steps 11-12. |
| Security and Git | Keep secrets out of Git, commit meaningful changes and preserve test logs. Review before submission. |

## Tool Input and Output Contracts

### queryEvidenceTelemetry

Input:
- reelId: required 24-character hexadecimal MongoDB ObjectId.

Output:
- reelId
- fps and FPS stability status
- verticalRecoilDeg
- syncOffsetMs
- frameDeltaMs when available
- sourceType: synthetic or verified
- source metadata and limitations

Read-only. Invalid and missing IDs are rejected.

### compareBanTimeline

Input:
- reelId: required 24-character hexadecimal MongoDB ObjectId.

Output:
- reelId
- banEvents with timestamps and source metadata
- handcamEvents with timestamps and source metadata
- timestamp difference when comparable
- uncertainty and missing-data explanation
- sourceType: synthetic or verified

Read-only. Do not infer misconduct from missing data.

### draftCommunityAppeal

Input:
- reelId: required 24-character hexadecimal MongoDB ObjectId.
- verifiedData: required object with bounded factual summary
  and source references.

Required policy:
- Reject unexpected properties.
- Reject oversized and malformed values.
- Revalidate the selected evidence record.
- Do not trust verifiedData as proof merely because the
  client supplied it.
- Require explicit, verifiable human confirmation before
  any stage operation.
- Only stage a draft; never publish or submit automatically.

Output after approval:
- staged appeal ID
- reel ID
- draft status
- source and verification limitations

On rejection or unavailable consent: no persistence.

## Current WebMCP Compatibility Notes

Slide-era references use navigator.modelContext and
unregisterTool(name).

The 2026-12-08 WebMCP Community Group draft uses:
- document.modelContext
- registerTool(tool, { signal: controller.signal })
- AbortController.abort() for unregistering
- execute(input, { signal })
- annotations.readOnlyHint

The required slide expression client.requestUserInteraction(...)
is not specified by the current WebMCP ModelContext interface.

This is an unresolved contract compatibility point.

Fail closed: do not manufacture a client object, accept an
agent-generated approval, or stage an appeal without verified
human approval. Step 08 must document actual browser behavior
and distinguish any separate manual UI consent workflow from
native agent confirmation.

If the required native consent mechanism cannot be established,
report that limitation rather than claiming full native PASS.

## Source References

W3C WebMCP Community Group draft:
https://webmachinelearning.github.io/webmcp/

Chrome WebMCP API updates:
https://developer.chrome.com/docs/ai/webmcp/updates

Chrome WebMCP guidance:
https://developer.chrome.com/docs/modern-web-guidance/guides/webmcp/webmcp

## Step 08 Implementation Evidence

- draftCommunityAppeal uses strict Zod input validation.
- The consent request precedes every local staging mutation.
- Only boolean true is accepted as an approval.
- Rejected, canceled, unavailable and erroneous consent causes no staging.
- A successful simulated approval stages an in-memory draft.
- The native Chrome execution path fails closed because the
  browser does not provide requestUserInteraction.
- Native approval is not verified and must not be claimed.
- Full details: docs/CONSENT_POLICY.md.
- Automated tests: src/tests/appealTool.test.js.
