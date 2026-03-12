import { Router } from 'express'
import { authenticate, requireAdmin } from '../middleware/auth'
import { getDashboard } from '../controllers/dashboard'
const r = Router()
r.get('/', authenticate, requireAdmin, getDashboard)
export default r
