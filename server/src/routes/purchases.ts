import { Router } from 'express'
import { authenticate, requireAdmin } from '../middleware/auth'
import { validate } from '../middleware/validate'
import { CreatePurchaseSchema } from '../schemas/index'
import { getPurchases, createPurchase, markArrived } from '../controllers/purchases'
const r = Router()
r.get('/',             authenticate, requireAdmin, getPurchases)
r.post('/',            authenticate, requireAdmin, validate(CreatePurchaseSchema), createPurchase)
r.patch('/:id/arrive', authenticate, requireAdmin, markArrived)
export default r
