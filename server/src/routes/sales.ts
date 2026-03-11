import { Router } from 'express'
const r = Router()
r.get('/', (_req, res) => res.status(501).json({ success: false, error: 'sales — Step 4.' }))
export default r
