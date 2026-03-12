import { Request, Response } from 'express'
import { supabaseAdmin } from '../config/supabase'

export async function getProducts(req: Request, res: Response) {
  try {
    const { data, error } = await supabaseAdmin.from('products').select('*').eq('business_id', req.user!.business_id).eq('is_active', true).order('name')
    if (error) throw error
    res.json({ success: true, data })
  } catch { res.status(500).json({ success: false, error: 'Failed to fetch products.' }) }
}

export async function createProduct(req: Request, res: Response) {
  try {
    const { data, error } = await supabaseAdmin.from('products').insert({ ...req.body, business_id: req.user!.business_id }).select().single()
    if (error) {
      if (error.code === '23505') return res.status(409).json({ success: false, error: 'A product with this SKU already exists.' })
      throw error
    }
    res.status(201).json({ success: true, data })
  } catch { res.status(500).json({ success: false, error: 'Failed to create product.' }) }
}

export async function updateProduct(req: Request, res: Response) {
  try {
    const { sku } = req.params
    const { data, error } = await supabaseAdmin.from('products').update(req.body).eq('sku', sku).eq('business_id', req.user!.business_id).select().single()
    if (error) throw error
    if (!data) return res.status(404).json({ success: false, error: 'Product not found.' })
    res.json({ success: true, data })
  } catch { res.status(500).json({ success: false, error: 'Failed to update product.' }) }
}

export async function archiveProduct(req: Request, res: Response) {
  try {
    const { sku } = req.params
    const { error } = await supabaseAdmin.from('products').update({ is_active: false }).eq('sku', sku).eq('business_id', req.user!.business_id)
    if (error) throw error
    res.json({ success: true, message: 'Product archived.' })
  } catch { res.status(500).json({ success: false, error: 'Failed to archive product.' }) }
}
