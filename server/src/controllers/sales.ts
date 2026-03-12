import { Request, Response } from 'express'
import { supabaseAdmin } from '../config/supabase'

export async function getSales(req: Request, res: Response) {
  try {
    const { data, error } = await supabaseAdmin.from('sales').select('*').eq('business_id', req.user!.business_id).order('sale_date', { ascending: false }).limit(100)
    if (error) throw error
    res.json({ success: true, data })
  } catch { res.status(500).json({ success: false, error: 'Failed to fetch sales.' }) }
}

export async function createSale(req: Request, res: Response) {
  try {
    const bizId = req.user!.business_id
    const { sku, quantity_sold, total_cash_received, campaign_id, customer_phone } = req.body
    const { data: product, error: prodErr } = await supabaseAdmin.from('products').select('current_stock, weighted_avg_cost, name').eq('sku', sku).eq('business_id', bizId).eq('is_active', true).single()
    if (prodErr || !product) return res.status(404).json({ success: false, error: 'Product not found.' })
    if (product.current_stock < quantity_sold) return res.status(400).json({ success: false, error: `Insufficient stock. Only ${product.current_stock} units available.` })

    const unit_cost_at_sale = product.weighted_avg_cost
    const { data: sale, error: saleErr } = await supabaseAdmin.from('sales').insert({ business_id: bizId, sku, quantity_sold, total_cash_received, unit_cost_at_sale, campaign_id: campaign_id ?? null, customer_phone: customer_phone ?? null }).select().single()
    if (saleErr) throw saleErr

    await supabaseAdmin.from('products').update({ current_stock: product.current_stock - quantity_sold }).eq('sku', sku).eq('business_id', bizId)

    const profit = total_cash_received - (unit_cost_at_sale * quantity_sold)
    res.status(201).json({ success: true, data: { ...sale, profit }, message: `Sale logged. Profit: TZS ${profit.toLocaleString()}` })
  } catch (err: any) {
    console.error('[createSale]', err.message)
    res.status(500).json({ success: false, error: 'Failed to log sale.' })
  }
}
