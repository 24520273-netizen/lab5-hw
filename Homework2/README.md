# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.

---

## Homework 2 - Agentic WebMCP Evidence & Chat Copilot

### Overview

A React and Express application demonstrating native WebMCP tools,
a human-facing evidence dashboard, and a read-only Chat Copilot.

All provided evidence records are synthetic teaching fixtures.

### Technology

- React 19 and Vite
- Express 5
- Zod
- Vitest, Testing Library, Supertest
- ESLint
- Native WebMCP

### Installation

Run `npm.cmd install`.

### Start Backend

Run `npm.cmd run server`.

Default backend: http://localhost:3001

### Start Frontend

Run `npm.cmd run dev`.

Open the URL displayed by Vite.

### WebMCP Tools

- queryEvidenceTelemetry: Read-only telemetry inspection.
- compareBanTimeline: Read-only timeline comparison.
- draftCommunityAppeal: Consent-guarded appeal draft.

### Chat Copilot

Supported commands:

- help
- telemetry <reelId>
- timeline <reelId>

The Copilot is deterministic and does not use an external LLM.

### Security and Consent

- Strict input validation.
- Read-only rate limiting.
- Prompt injection and XSS tests.
- Synthetic evidence is not verified evidence.
- Trusted human consent is required before appeal staging.
- Native mutation fails closed when consent is unavailable.
- No automatic appeal submission.

### Verification

- `npm.cmd test`
- `npm.cmd run lint`
- `npm.cmd run build`

### Documentation

- CODE_CONTRACT.md
- TASK_DECOMPOSITION.md
- TEST_EVIDENCE.md
- PERFORMANCE_RESULTS.md
- AI_FAILURE_AUDIT.md

### Limitations

Drafts are stored temporarily in application memory.
The backend rate limiter is process-local.
Native browser human consent is unavailable.
