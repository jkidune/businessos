import { Router } from 'express'
const r = Router()
r.get('/me', (_req, res) => res.status(501).json({ success: false, error: 'Auth — Step 3.' }))
export default r
