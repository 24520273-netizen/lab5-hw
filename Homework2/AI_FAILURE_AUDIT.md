# AI Failure Audit - Homework 2

Only observed failures are recorded here.
Do not invent failures, test outputs or verification evidence.

## AIF-001 - Wrong working directory

### Context

Step 1: workspace configuration.

The AI-generated instructions were executed from the parent
Lab5-HW directory instead of the Homework2 application directory.

### Observed Error

Get-Content could not find package.json.

Add-Member failed because the package object was null.

npm ls returned an empty dependency tree for the parent directory.

A vite.config.js file was also created outside Homework2.

### Root cause

The multi-command workflow did not adequately enforce the
required working directory before file operations.

### Correction

Use cd -LiteralPath with the complete Homework2 path.

Check that package.json exists before modifying project files.

Avoid automatically staging or deleting unrelated parent files.

### Corrected Procedure

cd -LiteralPath "...\Lab5-HW\Homework2"

Test-Path package.json

npm.cmd pkg get scripts

### Verification

The user confirmed that Step 1 was completed and the
browser exposed document.modelContext.registerTool.

The original failing commands and subsequent user confirmation
are preserved in the development conversation.

### Prevention

Every PowerShell operation must establish the intended
working directory and verify required files.

## Compatibility Decisions

The WebMCP API has evolved since the course slide examples.

Using the current documented API is a compatibility correction,
not an invented test failure.

Native consent support remains an explicit verification risk.

Additional failures will be added only when actually observed.

## Step 12 - RED and GREEN Verification

### Failure

The initial final-submission test run reported
four failed tests and one passed test.

Observed problems:

- TEST_EVIDENCE.md was missing.
- PERFORMANCE_RESULTS.md was missing.
- AI_FAILURE_AUDIT.md lacked explicit TDD labels.
- The required-documentation check failed.

### RED

Vitest reported:

- 5 tests executed.
- 1 test passed.
- 4 tests failed.

The failing tests demonstrated incomplete
submission documentation.

### Correction

The corrective procedure is:

1. Create TEST_EVIDENCE.md.
2. Create PERFORMANCE_RESULTS.md.
3. Preserve the existing AI failure audit.
4. Record the observed RED test output.
5. Re-run documentation readiness tests.

### GREEN

Target: All five submission readiness tests pass.

The GREEN result must be confirmed by a new
Vitest execution before it is recorded as completed.

### Verification

Run:

npm.cmd test -- src/tests/submissionReadiness.test.js

Then run:

npm.cmd test
npm.cmd run lint
npm.cmd run build

Only actual command results may be reported as PASS.

### Prevention

Check required files before final verification.
Avoid overwriting existing audit records.
Keep test output and documentation consistent.
