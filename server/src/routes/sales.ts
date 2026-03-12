import { Router } from 'express'
import { authenticate, requireAdmin } from '../middleware/auth'
import { validate } from '../middleware/validate'
import { CreateSaleSchema } from '../schemas/index'
import { getSales, createSale } from '../controllers/sales'
import { posRateLimiter } from '../middleware/rateLimiter'
const r = Router()
r.get('/',  authenticate, requireAdmin, getSales)
r.post('/', authenticate, posRateLimiter, validate(CreateSaleSchema), createSale)
export default r
