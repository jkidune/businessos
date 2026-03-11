import { z } from 'zod'

export const LoginSchema = z.object({
  email: z.string().email().max(255),
  password: z.string().min(8).max(128),
})

export const CreateProductSchema = z.object({
  sku: z.string().min(1).max(50).regex(/^[A-Z0-9-]+$/),
  name: z.string().min(1).max(255).trim(),
  category: z.enum(['Owned', 'Brand Collab']),
  base_unit: z.string().min(1).max(50).default('piece'),
  target_selling_price: z.number().int().positive(),
  reorder_threshold: z.number().int().nonnegative().default(10),
})

export const CreatePurchaseSchema = z.object({
  sku: z.string().min(1).max(50),
  supplier: z.string().min(1).max(255).trim(),
  quantity_base_units: z.number().int().positive(),
  total_product_cost: z.number().int().positive(),
  transport_cost: z.number().int().nonnegative().default(0),
  expected_arrival_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
})

export const CreateSaleSchema = z.object({
  sku: z.string().min(1).max(50),
  quantity_sold: z.number().int().positive(),
  total_cash_received: z.number().int().positive(),
  campaign_id: z.number().int().positive().nullable().optional(),
  customer_phone: z.string().max(20).nullable().optional(),
})

export const CreateCampaignSchema = z.object({
  name: z.string().min(1).max(255).trim(),
  ad_spend: z.number().int().positive(),
  start_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  end_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
}).refine(d => d.end_date >= d.start_date, {
  message: 'End date must be on or after start date', path: ['end_date'],
})
