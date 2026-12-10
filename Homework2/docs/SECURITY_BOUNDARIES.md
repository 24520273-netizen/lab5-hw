# Security Boundaries - Homework 2

## Overview

This document describes the security boundaries of the
Agentic WebMCP Evidence & Chat Copilot application.

## Untrusted Input Sources

- Evidence titles and metadata.
- Agent-supplied verifiedData fields.
- Appeal source references.
- Chat Copilot messages.
- API responses containing synthetic records.

## Implemented Controls

### 1. Prompt Injection Defense

Untrusted evidence and chat content are treated as data.

The read-only Chat Copilot does not interpret arbitrary
instructions as authorization to execute tools.

Agent-supplied instructions cannot bypass appeal consent.

### 2. XSS Protection

Untrusted text is rendered through React text nodes.

The interface does not interpret evidence titles
or chat messages as executable HTML.

### 3. Strict Input Validation

WebMCP tool inputs are validated using Zod.

Unexpected properties and malformed reel IDs
are rejected before API execution.

### 4. Dangerous Source References

Appeal source references are checked for
dangerous URL schemes.

Examples of rejected schemes:

- javascript:
- data:
- vbscript:
- file:

### 5. Read-only API Protection

Telemetry and timeline queries are read-only.

The Express backend enforces a shared limit
of 100 requests per minute per IP.

Exceeding the limit produces HTTP 429.

### 6. Human Consent

draftCommunityAppeal requires trusted human
consent before staging a draft.

When native consent is unavailable,
the mutation fails closed.

Simulated consent in tests is not proof
of real browser user approval.

No appeal is automatically submitted or published.

## Automated Verification

Security tests:

- src/tests/securityBoundaries.test.jsx
- src/tests/appealTool.test.js
- src/tests/webmcpRegistry.test.jsx
- server/tests/readOnlyRateLimit.test.js

The Step 9 verification recorded 96 passing tests.

## Limitations

The tests cover selected known attack patterns.
They do not prove immunity to every prompt-injection attack.

The local Chat Copilot is deterministic and read-only,
not an external language model.

The rate limiter is process-local.

Native WebMCP consent remains unavailable in
the implemented browser execution path.

React text escaping does not replace all forms
of URL validation and output sanitization.
