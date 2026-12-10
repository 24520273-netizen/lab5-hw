# AI Failure Audit - Homework 3

## Purpose

Record observed AI-assisted development failures,
their root causes, corrections, and verification.

Only actual incidents belong in this file.

## AIF-001 - Wrong Working Directory

### Original Context

Homework 3 was being initialized inside the shared
Lab5-HW repository.

### Observed Error

Commands were executed from the parent Lab5-HW directory.

The test runner attempted to load the parent
vite.config.js and failed to resolve @vitejs/plugin-react.

### Root Cause

The instructions did not consistently establish and verify
Homework3 as the current working directory.

### Correction

Use cd -LiteralPath with the full Homework3 path
before running npm or writing source files.

### Verification

After correcting the directory and project files,
the user reported:

- Vitest: 2 tests passed.
- ESLint: passed.
- Vite production build: passed.

## AIF-002 - Missing Test Script and Source Files

### Original Context

Step 1 required test and server files inside Homework3.

### Observed Error

npm.cmd test initially reported:

Missing script: "test"

The user also confirmed that these files were missing
from the Homework3 directory:

- server/app.js
- server/index.js
- server/tests/health.test.js
- src/tests/workspace.test.jsx

### Root Cause

Some configuration and file creation commands had
previously been executed in the parent directory.

### Correction

Configure npm scripts inside Homework3.

Create the required source and test files
inside the correct project directory.

### Verification

Observed results:

- 2/2 Vitest tests passed.
- ESLint passed.
- Vite production build passed in 179ms.

## AIF-003 - Misplaced Parent Repository Files

### Original Context

Homework3 must remain separate from Homework1
and Homework2 within the shared repository.

### Observed Error

The parent Lab5-HW directory contained unintended
Homework3-related files and directories:

- package.json
- package-lock.json
- .env.example
- vite.config.js
- server/
- src/

### Root Cause

Commands had been run from the parent repository
instead of Homework3.

### Correction

Back up the misplaced files outside the repository.

Preserve Homework1, Homework2, and Homework3.

Review Git status before cleanup or committing.

### Verification

The user confirmed that all six misplaced items
were backed up to a timestamped sibling directory.

The Homework3 working-tree status was empty
at the time of that check.

## AIF-004 - Incomplete Initial Commit Contents

### Original Context

Commit 01 was intended to provide a reproducible
Homework3 development workspace.

### Observed Error

The Git commit summary did not include:

- Homework3/vite.config.js
- Homework3/src/tests/workspace.test.jsx
- Homework3/.env.example

### Root Cause

Required files were not included in the original
staged file set.

### Correction

Check required files explicitly.

Review git diff --cached --name-only.

Add missing non-secret project files.

### Verification

The user subsequently confirmed Step 1 complete.

The final amended commit contents have not been
independently reproduced in this audit entry.

## Step 2 - Documentation TDD

### RED

Five documentation contract tests were written
before the four required project documents existed.

The user confirmed that all five tests failed.

### Correction

Create:

- project-rules.md
- TASK_DECOMPOSITION.md
- CODE_CONTRACT.md
- AI_FAILURE_AUDIT.md

### GREEN

All five documentation contract tests passed (user-confirmed).

### Verification

Run:

npm.cmd test -- src/tests/docsContracts.test.js

Then run:

npm.cmd test
npm.cmd run lint
npm.cmd run build

Record the actual results after execution.

## Audit Policy

An AI Failure Audit must distinguish:

- Observed Error
- Root Cause
- Correction
- Verification

Do not invent failed prompts, test logs,
code diffs, screenshots, or deployment evidence.

## Step 3 - Provider Test Failures

### Observed Error

The AppProvider tests initially failed with Invalid hook call
and a null useReducer dispatcher.

After reinstalling React dependencies, the next run
reported missing toHaveTextContent matcher support
and duplicate Switch room buttons across tests.

### Root Cause

The initial error was consistent with duplicate or
mismatched React module resolution.

The subsequent test failures resulted from missing
jest-dom matcher registration and missing DOM cleanup.

### Correction

- Reinstall React and React DOM in Homework3.
- Import @testing-library/jest-dom/vitest.
- Use afterEach(cleanup) to isolate component tests.

### Verification

The user confirmed that the corrected Step 3.3
tests passed.

The original Step 3.4 verification output was not
preserved in this audit.

Final regression verification (user-confirmed):
- 100/100 automated tests passed.
- ESLint passed.
- Vite production build passed.
- Production chat and mobile drawer were verified.

## Step 4 - Google OAuth Popup Blocked

### Observed Error

The browser displayed Firebase Error (auth/popup-blocked)
when the user attempted Google Sign-In.

### Root Cause

Chrome blocked the authentication popup for localhost.

### Correction

Allow pop-ups and redirects for http://localhost:5173
in Chrome site settings.

### Verification

The user confirmed successful Google Sign-In and Sign-Out
using the real Firebase project on localhost.

### Prevention

Verify browser popup permissions before diagnosing
Firebase configuration or authentication code.

## Step 5 - Firebase Admin Verification

### Observed Error

Firebase Console initially displayed:
Service account failed to load.

The service account appeared after the console
finished loading.

### Correction

Use the existing Firebase Admin service account.
Store its JSON credentials outside the repository.

### Verification

- Firebase Admin SDK initialized successfully.
- Firebase project: lab5-homework3.
- Real Google ID token returned HTTP 200.
- Verified user claims were returned by Express.
- Missing and invalid tokens returned HTTP 401.
- Automated security tests passed.

### Security

Never commit service-account JSON files,
private keys, or Firebase ID tokens.
## AIF-005 - MongoDB Atlas Connection Failure on Render

### Original Context

Homework 3 was deployed to Render with MongoDB Atlas
as the production database.

### Observed Error

The backend encountered a MongooseServerSelectionError
and could not connect to MongoDB Atlas.

### Root Cause

MongoDB Atlas Network Access did not allow the outbound
IP addresses used by Render.

### Correction

Update MongoDB Atlas Network Access to permit
the required Render outbound IP ranges.

### Verification

- Render successfully connected to MongoDB Atlas.
- MongoDB Change Stream watcher was registered.
- The backend reached Live status.
- Production message sending and real-time delivery worked.

### Prevention

Verify database network access before deploying
the backend to a new hosting provider.
## AIF-006 - Vercel Production Build Failure

### Original Context

Homework 3 was deployed to Vercel using the
Homework3 subdirectory of the Lab5-HW repository.

### Observed Error

The initial Vercel deployment attempts failed
during the build process.

The deployment also encountered configuration
and dependency issues.

### Root Cause

The Vite configuration and required dependencies
were not fully aligned with the production
build environment.

An older Git commit was also used during
one of the deployment attempts.

### Correction

- Correct the Vite configuration.
- Resolve missing dependencies.
- Update and commit the corrected files.
- Deploy the latest Git commit.
- Verify the Vercel build configuration.

### Verification

- Commit 8276cdc was deployed successfully.
- Vercel reported Ready / Production.
- Google authentication worked on the live website.
- Messages were saved successfully.
- Real-time delivery worked across browser tabs.

### Prevention

Before deploying:

- Run npm ci.
- Run npm test.
- Run npm run lint.
- Run npm run build.
- Verify the deployed Git commit.