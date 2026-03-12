import { Router } from 'express'
import { authenticate, requireAdmin } from '../middleware/auth'
import { validate } from '../middleware/validate'
import { CreateCampaignSchema } from '../schemas/index'
import { getCampaigns, createCampaign } from '../controllers/campaigns'
const r = Router()
r.get('/',  authenticate, requireAdmin, getCampaigns)
r.post('/', authenticate, requireAdmin, validate(CreateCampaignSchema), createCampaign)
export default r
