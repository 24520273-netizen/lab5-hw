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
