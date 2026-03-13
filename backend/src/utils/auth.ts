import jwt from 'jsonwebtoken'

export function signToken(userId: string) {
  const secret = process.env.JWT_SECRET

  if (!secret) {
    throw new Error('JWT secret is not configured')
  }

  return jwt.sign({ userId }, secret, { expiresIn: '7d' })
}
