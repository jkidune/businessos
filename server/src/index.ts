import 'dotenv/config'
import express from 'express'
import helmet from 'helmet'
import cors from 'cors'
import { globalRateLimiter } from './middleware/rateLimiter'
import { notFound, errorHandler } from './middleware/errorHandler'
import { validateEnv } from './config/env'
import authRoutes      from './routes/auth'
import productsRoutes  from './routes/products'
import purchasesRoutes from './routes/purchases'
import salesRoutes     from './routes/sales'
import campaignsRoutes from './routes/campaigns'
import dashboardRoutes from './routes/dashboard'

validateEnv()

const app  = express()
const PORT = process.env.PORT ?? 4000

app.use(helmet())
app.use(cors({
  origin: process.env.CLIENT_ORIGIN ?? 'http://localhost:5173',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}))
app.use(express.json({ limit: '10kb' }))
app.use(express.urlencoded({ extended: true, limit: '10kb' }))
app.use(globalRateLimiter)

app.get('/health', (_req, res) => res.json({ status: 'ok', ts: new Date().toISOString() }))

app.use('/api/auth',      authRoutes)
app.use('/api/products',  productsRoutes)
app.use('/api/purchases', purchasesRoutes)
app.use('/api/sales',     salesRoutes)
app.use('/api/campaigns', campaignsRoutes)
app.use('/api/dashboard', dashboardRoutes)

app.use(notFound)
app.use(errorHandler)

app.listen(PORT, () => {
  console.log(`✅  BusinessOS API → http://localhost:${PORT}`)
})

export default app
