import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto'
import process from 'node:process'

const COOKIE_NAME = 'hw1_voter'

function sign(uid, secret) {
  return createHmac('sha256', secret)
    .update(uid)
    .digest('hex')
}

function verifyToken(token, secret) {
  if (!token || !/^[a-f0-9]{32}\.[a-f0-9]{64}$/.test(token)) {
    return null
  }

  const [uid, signature] = token.split('.')

  const expected = Buffer.from(sign(uid, secret), 'hex')
  const received = Buffer.from(signature, 'hex')

  if (!timingSafeEqual(expected, received)) {
    return null
  }

  return uid
}

export function demoIdentity(req, res, next) {
  const secret = process.env.DEMO_SESSION_SECRET

  if (!secret || secret.length < 32) {
    return res.status(503).json({
      message: 'Demo identity is not configured',
    })
  }

  const rawCookie = req.headers.cookie
    ?.split(';')
    .map(part => part.trim())
    .find(part => part.startsWith(`${COOKIE_NAME}=`))

  const token = rawCookie?.slice(COOKIE_NAME.length + 1)
  let uid = verifyToken(token, secret)

  if (!uid) {
    uid = randomBytes(16).toString('hex')

    res.cookie(COOKIE_NAME, `${uid}.${sign(uid, secret)}`, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/api/v2/reels',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    })
  }

  req.user = { uid }
  next()
}
