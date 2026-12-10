# Human-in-the-Loop Consent Policy

## Mutation

Tool: draftCommunityAppeal

Input:
- reelId
- verifiedData.summary
- verifiedData.sources

## Approval Contract

The approval sequence is:

1. Validate input with strict Zod validation.
2. Verify evidence using the read-only telemetry API.
3. Request explicit human consent.
4. Reject any response other than boolean true.
5. Stage exactly one local draft if consent succeeds.

The slide contract refers to:

client.requestUserInteraction({
  reason: 'Generate & stage community appeal'
})

## Native WebMCP Compatibility

The current WebMCP ToolExecuteCallbackOptions contains
an AbortSignal but no requestUserInteraction method.

Therefore, in native Chrome WebMCP execution, this
tool fails closed with consent_unavailable.

The approved scenario is verified using an injected
test client. It is a simulated consent test, not
proof of native browser user confirmation.

The consequentialHint annotation is only a hint
to browser agents. It is not authorization.

## Rejected Operations

The following conditions cause no staging:

- Invalid input
- Missing or inconsistent evidence
- Consent unavailable
- Rejected consent
- Canceled consent
- Consent API failure
- Unverifiable consent response
- Aborted tool execution

## Temporary Storage

Drafts are stored in browser application memory
through src/services/appealStage.js.

Drafts are lost after a full page reload.

No network mutation endpoint is exposed in Step 08.

No appeal is published, sent or submitted.

## Data Integrity

The verifiedData field is user-supplied input.
Its name does not prove that the data is verified.

The server's source metadata is checked separately.
Synthetic records remain explicitly synthetic.

## Security Limitations

This implementation does not establish a trusted
approval boundary against scripts or browser agents
that can automate or execute JavaScript in the page.

A production system needs a trustworthy,
non-agent-controlled authorization mechanism
and server-side enforcement.

## Verification

Tests:
- src/tests/appealTool.test.js
- src/tests/webmcpRegistry.test.jsx

Verified separately:
- Simulated approval / rejection / cancellation
- Native fail-closed behavior on Chrome

Do not describe simulated approval as native consent.
