import { Request, Response } from 'express'
import { supabaseAdmin } from '../config/supabase'

export async function getDashboard(req: Request, res: Response) {
  try {
    const bizId = req.user!.business_id
    const { data: products, error: pErr } = await supabaseAdmin.from('products').select('*').eq('business_id', bizId).eq('is_active', true)
    if (pErr) throw pErr
    const { data: sales, error: sErr } = await supabaseAdmin.from('sales').select('*').eq('business_id', bizId)
    if (sErr) throw sErr
    const { data: campaigns, error: cErr } = await supabaseAdmin.from('campaigns').select('*').eq('business_id', bizId)
    if (cErr) throw cErr

    const totalRevenue = sales!.reduce((s: number, x: any) => s + x.total_cash_received, 0)
    const cogs         = sales!.reduce((s: number, x: any) => s + (x.quantity_sold * x.unit_cost_at_sale), 0)
    const adSpend      = campaigns!.reduce((s: number, c: any) => s + c.ad_spend, 0)
    const netProfit    = totalRevenue - cogs - adSpend
    const inventoryVal = products!.reduce((s: number, p: any) => s + (p.current_stock * p.weighted_avg_cost), 0)
    const lowStock     = products!.filter((p: any) => p.current_stock < p.reorder_threshold)

    const skuQty: Record<string, number> = {}
    sales!.forEach((s: any) => { skuQty[s.sku] = (skuQty[s.sku] || 0) + s.quantity_sold })
    const topSellers = Object.entries(skuQty).sort((a, b) => b[1] - a[1]).slice(0, 3)
      .map(([sku, qty]) => ({ sku, qty, name: products!.find((p: any) => p.sku === sku)?.name || sku }))

    const monthlyMap: Record<string, { revenue: number; profit: number }> = {}
    sales!.forEach((s: any) => {
      const month = new Date(s.sale_date).toLocaleString('default', { month: 'short' })
      if (!monthlyMap[month]) monthlyMap[month] = { revenue: 0, profit: 0 }
      monthlyMap[month].revenue += s.total_cash_received
      monthlyMap[month].profit  += s.total_cash_received - (s.quantity_sold * s.unit_cost_at_sale)
    })
    const chartData = Object.entries(monthlyMap).map(([month, v]) => ({ month, ...v }))

    res.json({ success: true, data: { kpis: { totalRevenue, cogs, adSpend, netProfit, inventoryVal }, lowStock, topSellers, chartData } })
  } catch (err: any) {
    console.error('[dashboard]', err.message)
    res.status(500).json({ success: false, error: 'Failed to load dashboard.' })
  }
}
