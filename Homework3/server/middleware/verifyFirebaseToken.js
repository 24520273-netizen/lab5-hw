import { getAuth } from 'firebase-admin/auth'

export default async function verifyFirebaseToken(req, res, next) {
  const authorization = req.headers.authorization

  const match =
    typeof authorization === 'string'
      ? /^Bearer ([^\s]+)$/.exec(authorization)
      : null

  if (!match) {
    return res.status(401).json({
      error: 'Unauthorized',
    })
  }

  const token = match[1]
  let decodedToken

  try {
    decodedToken = await getAuth().verifyIdToken(token)
  } catch {
    return res.status(401).json({
      error: 'Unauthorized',
    })
  }

  if (
    !decodedToken ||
    typeof decodedToken.uid !== 'string' ||
    decodedToken.uid.length === 0
  ) {
    return res.status(401).json({
      error: 'Unauthorized',
    })
  }

  req.user = decodedToken

  return next()
}
