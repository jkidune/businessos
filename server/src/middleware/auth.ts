import { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'

declare global {
  namespace Express {
    interface Request {
      user?: { id: string; email: string; role: 'admin' | 'cashier'; business_id: string }
    }
  }
}

export function authenticate(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization
  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, error: 'No token provided.', code: 'UNAUTHENTICATED' })
  }
  const token = authHeader.slice(7)
  try {
    const decoded = jwt.verify(token, process.env.SUPABASE_JWT_SECRET!) as jwt.JwtPayload
    req.user = {
      id: decoded.sub!,
      email: decoded.email ?? '',
      role: decoded.user_metadata?.role ?? 'cashier',
      business_id: decoded.user_metadata?.business_id ?? '',
    }
    next()
  } catch (err) {
    if (err instanceof jwt.TokenExpiredError) {
      return res.status(401).json({ success: false, error: 'Session expired.', code: 'TOKEN_EXPIRED' })
    }
    return res.status(401).json({ success: false, error: 'Invalid token.', code: 'TOKEN_INVALID' })
  }
}

export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ success: false, error: 'Admin privileges required.', code: 'FORBIDDEN' })
  }
  next()
}
