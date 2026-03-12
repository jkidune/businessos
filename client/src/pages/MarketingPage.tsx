import { useEffect, useState } from 'react'
import { fetchCampaigns, createCampaign } from '@/api'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import type { Campaign } from '@/types'

const fmt = (n: number) => `TZS ${Math.round(n).toLocaleString()}`

const toNumber = (value: unknown) => {
  if (typeof value === 'number') return value
  if (typeof value === 'string') return Number(value)
  if (Array.isArray(value)) return toNumber(value[0])
  return 0
}

type CampaignStats = {
  revenue?: number
  profit?: number
  units?: number
  cpa?: number
  roi?: number
  salesCount?: number
}

type CampaignWithStats = Campaign & { stats?: CampaignStats }

type CampaignForm = { name: string; ad_spend: string; start_date: string; end_date: string }

const EMPTY: CampaignForm = { name: '', ad_spend: '', start_date: '', end_date: '' }

type CampaignFieldKey = keyof CampaignForm

const CAMPAIGN_FIELDS: ReadonlyArray<{ label: string; key: CampaignFieldKey; placeholder?: string; type?: string }> = [
  { label: 'Campaign Name', key: 'name', placeholder: 'MarchPromo_26' },
  { label: 'Total Ad Spend (TZS)', key: 'ad_spend', placeholder: '50000', type: 'number' },
  { label: 'Start Date', key: 'start_date', type: 'date' },
  { label: 'End Date', key: 'end_date', type: 'date' },
]

const getErrorMessage = (e: unknown) => {
  const maybeAxios = e as { response?: { data?: { error?: string } } }
  return maybeAxios.response?.data?.error || 'Failed to create campaign.'
}

export default function MarketingPage() {
  const [campaigns, setCampaigns] = useState<CampaignWithStats[]>([])
  const [loading, setLoading]     = useState(true)
  const [showAdd, setShowAdd]     = useState(false)
  const [form, setForm]           = useState<CampaignForm>(EMPTY)
  const [saving, setSaving]       = useState(false)
  const [formErr, setFormErr]     = useState<string | null>(null)

  useEffect(() => {
    fetchCampaigns().then(setCampaigns).finally(() => setLoading(false))
  }, [])

  const handleAdd = async () => {
    setFormErr(null)
    if (!form.name || !form.ad_spend || !form.start_date || !form.end_date) { setFormErr('All fields are required.'); return }
    setSaving(true)
    try {
      const created = await createCampaign({ ...form, ad_spend: parseInt(form.ad_spend) })
      setCampaigns(prev => [{ ...created, stats: { revenue: 0, profit: 0, units: 0, cpa: 0, roi: 0, salesCount: 0 } }, ...prev])
      setShowAdd(false); setForm(EMPTY)
    } catch (e: unknown) {
      setFormErr(getErrorMessage(e))
    } finally { setSaving(false) }
  }

  const chartData = campaigns.map(c => ({
    name:    c.name.length > 14 ? c.name.slice(0, 14) + '…' : c.name,
    spend:   c.ad_spend,
    revenue: c.stats?.revenue ?? 0,
    profit:  Math.max(0, c.stats?.profit ?? 0),
  }))

  if (loading) return <div className="flex items-center justify-center h-screen"><div className="w-8 h-8 border-2 border-yellow-400 border-t-transparent rounded-full animate-spin" /></div>

  return (
    <div className="p-10">
      <div className="flex justify-between items-start mb-7">
        <div>
          <h1 className="font-display text-3xl font-bold text-stone-900 mb-1">Marketing & ROI</h1>
          <p className="text-stone-400 text-sm">Link ad spend to actual sales performance</p>
        </div>
        <button onClick={() => setShowAdd(true)} className="bg-stone-900 text-white px-5 py-2.5 rounded-xl text-sm font-bold hover:bg-stone-700">+ New Campaign</button>
      </div>
      <div className="bg-white rounded-2xl border border-stone-200 p-6 mb-6">
        <h3 className="font-semibold text-stone-900 mb-4">Spend vs Revenue vs Profit</h3>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={chartData} barGap={4}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" />
            <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#A8A29E' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: '#A8A29E' }} tickFormatter={v => `${(v/1000).toFixed(0)}K`} axisLine={false} tickLine={false} />
            <Tooltip formatter={(v) => fmt(toNumber(v))} contentStyle={{ borderRadius: 10, fontSize: 13 }} />
            <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
            <Bar dataKey="spend"   name="Ad Spend" fill="#FEE2E2" radius={[4,4,0,0]} />
            <Bar dataKey="revenue" name="Revenue"  fill="#F5C518" radius={[4,4,0,0]} />
            <Bar dataKey="profit"  name="Profit"   fill="#86EFAC" radius={[4,4,0,0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="flex flex-col gap-4">
        {campaigns.map(c => {
          const s = c.stats ?? {}
          return (
            <div key={c.id} className="bg-white rounded-2xl border border-stone-200 p-6">
              <div className="grid grid-cols-6 gap-4 items-start">
                <div className="col-span-2">
                  <h3 className="font-semibold text-stone-900 mb-1">{c.name}</h3>
                  <p className="text-xs text-stone-400 mb-3">{c.start_date} → {c.end_date}</p>
                  <div className="flex gap-2 flex-wrap">
                    <span className={`text-xs px-2.5 py-1 rounded-full font-semibold ${(s.roi ?? 0) > 200 ? 'bg-green-100 text-green-700' : (s.roi ?? 0) > 100 ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-600'}`}>ROI {s.roi ?? 0}%</span>
                    <span className="text-xs px-2.5 py-1 rounded-full font-semibold bg-stone-100 text-stone-500">{s.salesCount ?? 0} sales</span>
                  </div>
                </div>
                {[
                  { label: 'Ad Spend',   value: fmt(c.ad_spend),     color: '#DC2626' },
                  { label: 'Revenue',    value: fmt(s.revenue ?? 0), color: '#15803D' },
                  { label: 'Net Profit', value: fmt(s.profit ?? 0),  color: (s.profit ?? 0) > 0 ? '#15803D' : '#DC2626' },
                  { label: 'Units Sold', value: (s.units ?? 0).toLocaleString(), color: '#1C1917' },
                  { label: 'Cost/Unit',  value: fmt(s.cpa ?? 0),     color: '#57534E' },
                ].map(stat => (
                  <div key={stat.label}>
                    <p className="text-xs font-semibold text-stone-400 uppercase tracking-wide mb-1">{stat.label}</p>
                    <p style={{ color: stat.color }} className="font-display text-lg font-bold">{stat.value}</p>
                  </div>
                ))}
              </div>
            </div>
          )
        })}
      </div>
      {showAdd && (
        <div className="fixed inset-0 bg-stone-900/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-8 w-[440px] shadow-2xl">
            <h2 className="font-display text-xl font-bold text-stone-900 mb-6">New Campaign</h2>
            {formErr && <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700 mb-4">{formErr}</div>}
            <div className="flex flex-col gap-4">
              {CAMPAIGN_FIELDS.map(f => (
                <div key={f.key}>
                  <label className="block text-xs font-semibold text-stone-700 mb-1.5 uppercase tracking-wide">{f.label}</label>
                  <input value={form[f.key]} onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))}
                    placeholder={f.placeholder} type={f.type || 'text'}
                    className="w-full border border-stone-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-yellow-400" />
                </div>
              ))}
              <div className="bg-yellow-50 border border-yellow-200 rounded-xl px-4 py-3">
                <p className="text-xs text-yellow-700">💡 Tag sales to this campaign via the POS campaign dropdown.</p>
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => { setShowAdd(false); setFormErr(null) }} className="flex-1 py-3 border border-stone-200 rounded-xl text-sm text-stone-500">Cancel</button>
              <button onClick={handleAdd} disabled={saving} className="flex-1 py-3 bg-stone-900 text-white rounded-xl text-sm font-bold disabled:bg-stone-300">{saving ? 'Saving…' : 'Create Campaign'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
