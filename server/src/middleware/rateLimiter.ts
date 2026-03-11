import rateLimit from 'express-rate-limit'

export const globalRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, max: 100, standardHeaders: true, legacyHeaders: false,
  message: { success: false, error: 'Too many requests.', code: 'RATE_LIMITED' },
})

export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, max: 10, standardHeaders: true, legacyHeaders: false,
  message: { success: false, error: 'Too many login attempts. Wait 15 minutes.', code: 'AUTH_RATE_LIMITED' },
})

export const posRateLimiter = rateLimit({
  windowMs: 60 * 1000, max: 30, standardHeaders: true, legacyHeaders: false,
  message: { success: false, error: 'Sales submitted too quickly.', code: 'POS_RATE_LIMITED' },
})
