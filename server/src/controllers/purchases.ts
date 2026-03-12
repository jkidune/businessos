import { Request, Response } from 'express'
import { supabaseAdmin } from '../config/supabase'

export async function getPurchases(req: Request, res: Response) {
  try {
    const { data, error } = await supabaseAdmin.from('purchases').select('*').eq('business_id', req.user!.business_id).order('purchase_date', { ascending: false })
    if (error) throw error
    res.json({ success: true, data })
  } catch { res.status(500).json({ success: false, error: 'Failed to fetch purchases.' }) }
}

export async function createPurchase(req: Request, res: Response) {
  try {
    const bizId = req.user!.business_id
    const { sku, supplier, quantity_base_units, total_product_cost, transport_cost, expected_arrival_date } = req.body
    const landed_unit_cost = Math.round((total_product_cost + (transport_cost ?? 0)) / quantity_base_units)
    const { data, error } = await supabaseAdmin.from('purchases').insert({ business_id: bizId, sku, supplier, quantity_base_units, total_product_cost, transport_cost: transport_cost ?? 0, landed_unit_cost, expected_arrival_date, status: 'Pending' }).select().single()
    if (error) throw error
    res.status(201).json({ success: true, data })
  } catch { res.status(500).json({ success: false, error: 'Failed to create purchase.' }) }
}

export async function markArrived(req: Request, res: Response) {
  try {
    const bizId = req.user!.business_id
    const { id } = req.params
    const { data: purchase, error: pErr } = await supabaseAdmin.from('purchases').select('*').eq('id', id).eq('business_id', bizId).single()
    if (pErr || !purchase) return res.status(404).json({ success: false, error: 'Purchase not found.' })
    if (purchase.status === 'Arrived') return res.status(400).json({ success: false, error: 'Already marked as arrived.' })

    const { data: product, error: prodErr } = await supabaseAdmin.from('products').select('current_stock, weighted_avg_cost').eq('sku', purchase.sku).eq('business_id', bizId).single()
    if (prodErr || !product) return res.status(404).json({ success: false, error: 'Product not found.' })

    const newStock = product.current_stock + purchase.quantity_base_units
    const newWac   = Math.round(((product.current_stock * product.weighted_avg_cost) + (purchase.quantity_base_units * purchase.landed_unit_cost)) / newStock)

    await Promise.all([
      supabaseAdmin.from('purchases').update({ status: 'Arrived' }).eq('id', id).eq('business_id', bizId),
      supabaseAdmin.from('products').update({ current_stock: newStock, weighted_avg_cost: newWac }).eq('sku', purchase.sku).eq('business_id', bizId),
    ])
    res.json({ success: true, message: `Stock updated: +${purchase.quantity_base_units} units. New WAC: TZS ${newWac.toLocaleString()}.` })
  } catch (err: any) {
    console.error('[markArrived]', err.message)
    res.status(500).json({ success: false, error: 'Failed to mark as arrived.' })
  }
}
