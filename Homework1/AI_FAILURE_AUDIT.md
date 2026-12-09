# AI Failure Audit

## Purpose

Document actual AI-generated failures, their root causes,
corrections and verification evidence.

## Audit Template

### Failure ID

- Date:
- Related task:
- Original prompt:
- AI-generated output:
- Observed failure:
- Root cause:
- Corrected code or diff:
- Verification command:
- Actual verification result:
- Prevention rule:

## Recorded Failures

Verified implementation failures are recorded below.

## Audit Policy

- Expected TDD failures are not AI failures.
- Every recorded failure must have reproducible evidence.
- Never fabricate prompts, errors or test results.

### AIF-001 - Missing Backend Files
- Related steps: 7-8
- Failure: ERR_MODULE_NOT_FOUND for EvidenceReel.js.
- Additional missing files: db.js and models.test.js.
- Root cause: Incomplete file verification before proceeding.
- Correction: Restored missing files and model tests.
- Verification: MongoDB seed completed and GET API returned four reels.

### AIF-002 - Invalid MongoDB URI
- Related step: 8
- Failure: Seed requires the lab5_hw1 development database.
- Root cause: Incorrect or missing MONGODB_URI.
- Correction: Updated local .env configuration.
- Verification: Two consecutive seed runs completed.

### AIF-003 - React Fast Refresh Warnings
- Related step: 8
- Failure: Four react(only-export-components) warnings.
- Root cause: Provider, contexts and hooks exported together.
- Correction: Separated AppProvider, AppContexts and useAppContext.
- Verification: Refer to docs/evidence/final-lint.txt.
