import { Request, Response } from 'express'
import { supabaseAdmin } from '../config/supabase'

export async function getCampaigns(req: Request, res: Response) {
  try {
    const bizId = req.user!.business_id
    const { data: campaigns, error: cErr } = await supabaseAdmin.from('campaigns').select('*').eq('business_id', bizId).order('created_at', { ascending: false })
    if (cErr) throw cErr
    const { data: sales, error: sErr } = await supabaseAdmin.from('sales').select('*').eq('business_id', bizId)
    if (sErr) throw sErr

    const enriched = campaigns!.map((c: any) => {
      const tagged  = sales!.filter((s: any) => s.campaign_id === c.id)
      const revenue = tagged.reduce((sum: number, s: any) => sum + s.total_cash_received, 0)
      const cogs    = tagged.reduce((sum: number, s: any) => sum + (s.quantity_sold * s.unit_cost_at_sale), 0)
      const profit  = revenue - cogs - c.ad_spend
      const units   = tagged.reduce((sum: number, s: any) => sum + s.quantity_sold, 0)
      const cpa     = units > 0 ? Math.round(c.ad_spend / units) : 0
      const roi     = c.ad_spend > 0 ? Math.round(((revenue - cogs) / c.ad_spend) * 100) : 0
      return { ...c, stats: { revenue, cogs, profit, units, cpa, roi, salesCount: tagged.length } }
    })
    res.json({ success: true, data: enriched })
  } catch { res.status(500).json({ success: false, error: 'Failed to fetch campaigns.' }) }
}

export async function createCampaign(req: Request, res: Response) {
  try {
    const { data, error } = await supabaseAdmin.from('campaigns').insert({ ...req.body, business_id: req.user!.business_id }).select().single()
    if (error) throw error
    res.status(201).json({ success: true, data })
  } catch { res.status(500).json({ success: false, error: 'Failed to create campaign.' }) }
}
