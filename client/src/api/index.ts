import { api } from '@/lib/api'

export const fetchDashboard  = () => api.get('/api/dashboard').then(r => r.data.data)
export const fetchProducts   = () => api.get('/api/products').then(r => r.data.data)
export const createProduct   = (body: Record<string, unknown>) => api.post('/api/products', body).then(r => r.data.data)
export const archiveProduct  = (sku: string) => api.delete(`/api/products/${sku}`)
export const fetchPurchases  = () => api.get('/api/purchases').then(r => r.data.data)
export const createPurchase  = (body: Record<string, unknown>) => api.post('/api/purchases', body).then(r => r.data.data)
export const markArrived     = (id: number) => api.patch(`/api/purchases/${id}/arrive`).then(r => r.data)
export const fetchSales      = () => api.get('/api/sales').then(r => r.data.data)
export const createSale      = (body: Record<string, unknown>) => api.post('/api/sales', body).then(r => r.data)
export const fetchCampaigns  = () => api.get('/api/campaigns').then(r => r.data.data)
export const createCampaign  = (body: Record<string, unknown>) => api.post('/api/campaigns', body).then(r => r.data.data)
