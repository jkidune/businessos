export type UserRole = 'admin' | 'cashier'

export interface AppUser {
  id: string
  email: string
  name: string
  role: UserRole
  business_id: string
}

export interface Product {
  sku: string
  name: string
  category: 'Owned' | 'Brand Collab'
  base_unit: string
  target_selling_price: number
  current_stock: number
  weighted_avg_cost: number
  reorder_threshold: number
  is_active: boolean
  created_at: string
}

export interface Purchase {
  id: number
  sku: string
  supplier: string
  quantity_base_units: number
  total_product_cost: number
  transport_cost: number
  landed_unit_cost: number
  status: 'Pending' | 'Arrived'
  expected_arrival_date: string
  purchase_date: string
}

export interface Sale {
  id: number
  sku: string
  quantity_sold: number
  total_cash_received: number
  unit_cost_at_sale: number
  campaign_id: number | null
  customer_phone: string | null
  sale_date: string
}

export interface Campaign {
  id: number
  name: string
  ad_spend: number
  start_date: string
  end_date: string
  created_at: string
}

export interface ApiSuccess<T> { success: true; data: T; message?: string }
export interface ApiError      { success: false; error: string; code?: string }
export type ApiResponse<T> = ApiSuccess<T> | ApiError
