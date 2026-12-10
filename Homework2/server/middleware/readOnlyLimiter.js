export function createReadOnlyLimiter({
  limit = 100,
  windowMs = 60_000,
  now = () => Date.now(),
} = {}) {
  const buckets = new Map()

  return function readOnlyLimiter(req, res, next) {
    const current = now()
    const clientKey = req.ip || req.socket.remoteAddress || 'unknown'
    let bucket = buckets.get(clientKey)

    if (!bucket || current >= bucket.resetAt) {
      bucket = {
        count: 0,
        resetAt: current + windowMs,
      }
      buckets.set(clientKey, bucket)
    }

    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((bucket.resetAt - current) / 1000)
    )

    res.set('X-RateLimit-Limit', String(limit))
    res.set('X-RateLimit-Remaining', String(
      Math.max(0, limit - bucket.count)
    ))

    if (bucket.count >= limit) {
      res.set('Retry-After', String(retryAfterSeconds))

      return res.status(429).json({
        code: 'RATE_LIMITED',
        message: 'Read-only request limit exceeded.',
        retryAfterSeconds,
      })
    }

    bucket.count += 1
    res.set(
      'X-RateLimit-Remaining',
      String(Math.max(0, limit - bucket.count))
    )

    next()
  }
}

export const readOnlyLimiter = createReadOnlyLimiter()
