# Homework 2 - Task Decomposition

Statuses: Done, In progress, Not started.

| Step | Task | Acceptance criteria | Status | Commit |
|---|---|---|---|---|
| 01 | Workspace setup | React, Vite, Vitest, browser compatibility detection | Done | chore: initialize agentic web workspace |
| 02 | Engineering contracts | Project rules, contracts, decomposition and audit | Done | docs: define webmcp contracts and project rules |
| 03 | State architecture | Pure reducer, split contexts, application shell | Not started | feat: implement split context architecture |
| 04 | Evidence data and API | Telemetry and timeline services, synthetic source labels | Done | feat: add evidence data and api services |
| 05 | WebMCP registration | Three tools, compatibility guard, lifecycle cleanup | Not started | feat: implement webmcp registration lifecycle |
| 06 | Telemetry tool | Read-only schema, execution and error tests | Done | feat: add telemetry query tool |
| 07 | Timeline and rate limiting | Ban/handcam comparison, 100 requests per minute | Not started | feat: add timeline comparison and rate limiting |
| 08 | Human consent | Strict payload validation, approved/rejected/canceled cases | Done (simulated approval; native fail-closed) | feat: implement consent guarded appeal tool |
| 09 | Security verification | Prompt injection, XSS, invalid input and no bypass | Not started | test: enforce agent security boundaries |
| 10 | Dual interface and discovery | Human UI, agent tools, llms.txt and robots.txt | Not started | feat: complete dual interface and agent discovery |
| 11 | Integration and accessibility | Native checks where supported, responsive UI, Lighthouse | Not started | test: verify webmcp integration and accessibility |
| 12 | Final submission | Tests, audit, screenshots, README, Git and documentation | Not started | docs: finalize verification and submission materials |

## Completion Policy

A step becomes Done only after its acceptance criteria are verified.

Native WebMCP verification and mock verification are separate results.

Step 08 must explicitly report any unresolved native consent API
compatibility issue rather than bypassing user approval.

## Scope Restrictions

Homework 2 only.

No Pusher, WebSocket, Firebase OAuth, Change Streams,
multi-room chat or unnecessary LLM API integration.
