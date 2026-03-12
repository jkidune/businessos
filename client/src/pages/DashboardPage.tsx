import { useEffect, useState } from 'react'
import { fetchDashboard } from '@/api'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'

const fmt = (n: number) => `TZS ${Math.round(n).toLocaleString()}`

const toNumber = (value: unknown) => {
  if (typeof value === 'number') return value
  if (typeof value === 'string') return Number(value)
  if (Array.isArray(value)) return toNumber(value[0])
  return 0
}

type DashboardKpis = {
  netProfit: number
  inventoryVal: number
  totalRevenue: number
  adSpend: number
}

type DashboardLowStockItem = {
  sku: string
  name: string
  current_stock: number
  reorder_threshold: number
}

type DashboardTopSeller = {
  sku: string
  name: string
  qty: number
}

type DashboardChartPoint = {
  month: string
  revenue: number
  profit: number
}

type DashboardData = {
  kpis: DashboardKpis
  lowStock: DashboardLowStockItem[]
  topSellers: DashboardTopSeller[]
  chartData: DashboardChartPoint[]
}

export default function DashboardPage() {
  const [data, setData]       = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState<string | null>(null)

  useEffect(() => {
    fetchDashboard()
      .then(setData)
      .catch(() => setError('Failed to load dashboard.'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="flex items-center justify-center h-screen"><div className="w-8 h-8 border-2 border-yellow-400 border-t-transparent rounded-full animate-spin" /></div>
  if (error)   return <div className="p-10 text-red-500">{error}</div>
  if (!data)   return <div className="p-10 text-red-500">Failed to load dashboard.</div>

  const { kpis, lowStock, topSellers, chartData } = data
  const kpiCards = [
    { label: 'Net Profit',      value: fmt(kpis.netProfit),    sub: 'Revenue − COGS − Ad Spend', bg: kpis.netProfit > 0 ? '#DCFCE7' : '#FEE2E2', color: kpis.netProfit > 0 ? '#15803D' : '#DC2626' },
    { label: 'Inventory Value', value: fmt(kpis.inventoryVal), sub: 'All stock × landed cost',   bg: '#FEF3C7', color: '#B45309' },
    { label: 'Total Revenue',   value: fmt(kpis.totalRevenue), sub: 'All recorded sales',         bg: '#F5F0E8', color: '#1C1917' },
    { label: 'Ad Spend',        value: fmt(kpis.adSpend),      sub: 'All campaigns',              bg: '#FEE2E2', color: '#DC2626' },
  ]

  return (
    <div className="p-10 min-h-screen">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold text-stone-900 mb-1">Good morning ☀️</h1>
        <p className="text-stone-400 text-sm">Rose Beauty Palace — live snapshot</p>
      </div>
      <div className="grid grid-cols-4 gap-4 mb-6">
        {kpiCards.map(k => (
          <div key={k.label} style={{ background: k.bg }} className="rounded-2xl border border-stone-200 p-5">
            <p className="text-xs font-semibold text-stone-400 uppercase tracking-wide mb-2">{k.label}</p>
            <p style={{ color: k.color }} className="font-display text-xl font-bold mb-1">{k.value}</p>
            <p className="text-xs text-stone-400">{k.sub}</p>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="col-span-2 bg-white rounded-2xl border border-stone-200 p-6">
          <h3 className="font-semibold text-stone-900 mb-4">Revenue vs Profit</h3>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#A8A29E' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#A8A29E' }} tickFormatter={v => `${(v/1000).toFixed(0)}K`} axisLine={false} tickLine={false} />
              <Tooltip formatter={(v) => fmt(toNumber(v))} contentStyle={{ borderRadius: 10, fontSize: 13 }} />
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
              <Line type="monotone" dataKey="revenue" stroke="#F5C518" strokeWidth={2.5} dot={{ fill: '#F5C518', r: 4 }} name="Revenue" />
              <Line type="monotone" dataKey="profit"  stroke="#15803D" strokeWidth={2.5} dot={{ fill: '#15803D', r: 4 }} name="Profit" />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="bg-white rounded-2xl border border-stone-200 p-6">
          <h3 className="font-semibold text-stone-900 mb-4">🏆 Top Sellers</h3>
          <div className="flex flex-col gap-4">
            {topSellers.map((s, i) => (
              <div key={s.sku}>
                <div className="flex justify-between mb-1.5">
                  <div className="flex items-center gap-2">
                    <span className={`w-5 h-5 rounded-md flex items-center justify-center text-xs font-bold ${i === 0 ? 'bg-yellow-400 text-stone-900' : 'bg-stone-100 text-stone-500'}`}>{i+1}</span>
                    <span className="text-sm font-medium text-stone-800 truncate max-w-[130px]">{s.name}</span>
                  </div>
                  <span className="text-xs text-stone-400">{s.qty} units</span>
                </div>
                <div className="h-1.5 rounded-full bg-stone-100">
                  <div style={{ width: `${(s.qty / topSellers[0].qty) * 100}%` }} className={`h-full rounded-full ${i === 0 ? 'bg-yellow-400' : 'bg-stone-300'}`} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      {lowStock.length > 0 && (
        <div className="bg-orange-50 border border-orange-200 rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-3">
            <span>⚠️</span>
            <h3 className="font-semibold text-orange-800">{lowStock.length} item{lowStock.length !== 1 ? 's' : ''} need restocking</h3>
          </div>
          <div className="flex gap-3 flex-wrap">
            {lowStock.map((p) => (
              <div key={p.sku} className="bg-white rounded-xl px-4 py-2.5 border border-orange-200">
                <p className="text-sm font-semibold text-stone-900">{p.name}</p>
                <p className="text-xs text-red-500">{p.current_stock} left · min {p.reorder_threshold}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
