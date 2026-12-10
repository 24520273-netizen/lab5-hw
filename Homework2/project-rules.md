# Project Rules - Homework 2

## Engineering Workflow

Contract -> RED -> GREEN -> Refactor.

- Define acceptance criteria before implementation.
- Write a failing test before implementing a feature.
- Do not claim PASS without observed verification.
- Keep meaningful atomic commits.
- Use JavaScript/JSX, React 19, Vite and native CSS.
- Keep Homework 2 separate from Homework 1 and Homework 3.

## React Architecture

- Use a pure reducer with useReducer.
- Separate AppStateContext and AppDispatchContext.
- Never mutate reducer state.
- Derive filters and pagination during rendering.
- Use stable database IDs as React keys.
- Use AbortController for request lifecycle cleanup.

## WebMCP

- Prefer document.modelContext, not the removed navigator API.
- Register tools through an imperative registry and React lifecycle hook.
- Use AbortController signals for registration cleanup.
- Never rely on tool annotations as the only security boundary.
- Read-only tools must not mutate persistent or application data.
- Explicitly distinguish native browser tests from simulated tests.
- Preserve the human interface when WebMCP is unavailable.

## Human Consent

Fail closed.

- Validate inputs before executing operations.
- Require verifiable human approval before an AI mutation.
- Reject, cancel, error or unavailable consent must cause no mutation.
- Never approve on behalf of the user.
- Never allow untrusted metadata to override consent.
- Do not automatically publish or send an appeal.

## Security

No secrets in Git.

- Never commit .env, tokens, credentials or private keys.
- Do not expose server secrets through VITE_ variables.
- Validate requests in both frontend tools and backend services.
- Treat chat content and evidence metadata as untrusted.
- Do not use dangerouslySetInnerHTML for untrusted content.
- Apply and test read-only rate limits.
- Do not present synthetic evidence as verified evidence.

## Quality Gates

- All applicable tests must pass.
- Lint and production build must pass.
- Lighthouse Accessibility target: at least 95.
- Preserve real test output and browser screenshots.
- Record genuine failures and corrections in AI_FAILURE_AUDIT.md.

## Git

- Target 10-12 meaningful commits, maximum 14 if necessary.
- Inspect staged files before each commit.
- Do not manufacture commits or test evidence.
- Do not push to a remote without explicit instruction.
