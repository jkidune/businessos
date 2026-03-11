import { Request, Response, NextFunction } from 'express'

export function notFound(req: Request, res: Response) {
  res.status(404).json({ success: false, error: `Not found: ${req.method} ${req.path}` })
}

export function errorHandler(err: Error, _req: Request, res: Response, _next: NextFunction) {
  console.error('[ERROR]', err.message)
  res.status(500).json({ success: false, error: 'An unexpected error occurred.' })
}
