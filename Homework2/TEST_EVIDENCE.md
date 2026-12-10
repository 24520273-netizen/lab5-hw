# Test Evidence - Homework 2

## Overview

This document records testing evidence for the
Agentic WebMCP Evidence & Chat Copilot application.

## Automated Verification

Testing tools:

- Vitest: unit and integration tests.
- Testing Library: React component tests.
- Supertest: Express API tests.
- ESLint: code quality checks.
- Vite: production build verification.

## Previous Results

Step 10:
- 106 automated tests passed.
- ESLint passed.
- Vite production build passed.

Final Step 12:
- Final test count: 118 passed (17 test files).
- ESLint: PASS (0 errors).
- Vite build: PASS (203 ms).

## Native WebMCP Verification

Chrome was used to verify WebMCP tool registration.

Registered tools:

1. queryEvidenceTelemetry
2. compareBanTimeline
3. draftCommunityAppeal

Read-only execution was checked in Chrome.

Native appeal mutation fails closed when trusted
human consent is unavailable.

## Security Verification

- Strict Zod input validation.
- Prompt injection defense tests.
- XSS rendering tests.
- Dangerous source reference rejection.
- Rate limiting.
- Human consent boundaries.
- AbortController cleanup.

## Accessibility Verification

Accessibility tests cover:

- Accessible controls.
- Live query status.
- Keyboard navigation.
- Visible focus.
- Responsive layout.

Lighthouse results are documented separately.

## Evidence Files

- docs/evidence/vitest_final.txt
- docs/evidence/eslint_final.txt
- docs/evidence/vite_build_final.txt

These logs will be generated during final verification.

## Limitations

Synthetic teaching data is not verified evidence.
Mocked consent is not native human approval.
Automated tests do not prove full WCAG compliance.
