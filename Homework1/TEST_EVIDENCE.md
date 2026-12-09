# Test Evidence

## Step 10 - Concurrency and Database Consistency

Verification date: 2026-12-09 22:31:32

Environment:
- Express 5
- Mongoose 8
- MongoDB replica set lab5rs
- Dedicated test database lab5_hw1_test
- Supertest and Vitest

## Verified Scenarios

1. Twenty simultaneous requests from one voter.
2. Twenty simultaneous requests from different voters.
3. One voter endorsing separate reels.
4. Duplicate protection across PATCH and POST.
5. Endorsement counter equals signature count.

## Evidence

See docs/evidence/step10-concurrency.txt

The test log records actual assertions and results.

## Commands

npm.cmd test -- server/tests/concurrency.test.js
npm.cmd test
npm.cmd run lint
npm.cmd run build

## Limitations

- Local single-node replica set.
- Anonymous demo identity, not real authentication.
- Production load and performance are not established
  by these integration tests.
