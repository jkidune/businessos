import { Router } from 'express'
import { authenticate, requireAdmin } from '../middleware/auth'
import { validate } from '../middleware/validate'
import { CreateProductSchema } from '../schemas/index'
import { getProducts, createProduct, updateProduct, archiveProduct } from '../controllers/products'
const r = Router()
r.get('/',        authenticate, getProducts)
r.post('/',       authenticate, requireAdmin, validate(CreateProductSchema), createProduct)
r.put('/:sku',    authenticate, requireAdmin, updateProduct)
r.delete('/:sku', authenticate, requireAdmin, archiveProduct)
export default r
