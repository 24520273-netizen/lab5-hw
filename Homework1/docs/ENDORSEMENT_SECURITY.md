# Endorsement Security and Consistency

## API Endpoints

PATCH /api/v2/reels/:id/endorse
POST /api/v2/reels/:id/signatures

Both routes use one endorsement service.

## Demo Identity

- Server generates a random anonymous voter UID.
- The UID is stored in an HMAC-signed HttpOnly cookie.
- Client-supplied UID values are ignored.
- voterHash = SHA256(req.ip + req.user.uid).

This is a demonstration identity mechanism, not
production authentication or proof of one real person.

Clearing cookies allows an anonymous visitor to
receive a different identity.

## Database Consistency

- A unique compound index prevents duplicate signatures.
- Signature insertion and atomic $inc run in one transaction.
- A failed transaction must not leave a partial update.
- Duplicate signatures return HTTP 409.

## Infrastructure

A local single-node MongoDB replica set named lab5rs
is used for transaction testing on port 27018.

The development database and test database are separate.

## Limitations

- Production requires real authentication and abuse protection.
- A single-node replica set has no redundancy.
- Concurrency stress testing is performed in Step 10.
- Never expose DEMO_SESSION_SECRET.
