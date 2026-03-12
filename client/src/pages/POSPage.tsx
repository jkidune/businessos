import { useEffect, useState } from 'react'
import { fetchProducts, fetchCampaigns, createSale } from '@/api'
import type { Campaign } from '@/types'

export default function POSPage() {
  type ProductListItem = {
    sku: string
    name: string
    target_selling_price: number
    current_stock: number
    reorder_threshold: number
  }

  type CartItem = ProductListItem & { qty: number }

  const getErrorMessage = (e: unknown) => {
    const maybeAxios = e as { response?: { data?: { error?: string } } }
    return maybeAxios.response?.data?.error || 'Sale failed.'
  }

  const [products, setProducts]   = useState<ProductListItem[]>([])
  const [campaigns, setCampaigns] = useState<Campaign[]>([])
  const [cart, setCart]           = useState<CartItem[]>([])
  const [search, setSearch]       = useState('')
  const [campaign, setCampaign]   = useState('')
  const [loading, setLoading]     = useState(true)
  const [toast, setToast]         = useState<string | null>(null)
  const [charging, setCharging]   = useState(false)

  useEffect(() => {
    Promise.all([fetchProducts(), fetchCampaigns()])
      .then(([p, c]) => { setProducts(p); setCampaigns(c) })
      .finally(() => setLoading(false))
  }, [])

  const addToCart = (p: ProductListItem) => {
    setCart(prev => {
      const ex = prev.find(i => i.sku === p.sku)
      if (ex) return prev.map(i => i.sku === p.sku ? { ...i, qty: i.qty + 1 } : i)
      return [...prev, { ...p, qty: 1 }]
    })
  }

  const updateQty = (sku: string, qty: number) => {
    if (qty < 1) { setCart(prev => prev.filter(i => i.sku !== sku)); return }
    setCart(prev => prev.map(i => i.sku === sku ? { ...i, qty } : i))
  }

  const total     = cart.reduce((s, i) => s + i.target_selling_price * i.qty, 0)
  const cartCount = cart.reduce((s, i) => s + i.qty, 0)

  const handleCharge = async () => {
    if (!cart.length) return
    setCharging(true)
    try {
      const camp = campaigns.find(c => c.name === campaign)
      await Promise.all(cart.map(item => createSale({
        sku: item.sku,
        quantity_sold: item.qty,
        total_cash_received: item.target_selling_price * item.qty,
        campaign_id: camp?.id ?? null,
      })))
      setProducts(prev => prev.map(p => {
        const item = cart.find(i => i.sku === p.sku)
        return item ? { ...p, current_stock: p.current_stock - item.qty } : p
      }))
      setCart([]); setCampaign('')
      setToast(`TZS ${total.toLocaleString()} sale logged!`)
      setTimeout(() => setToast(null), 4000)
    } catch (e: unknown) {
      setToast(`Error: ${getErrorMessage(e)}`)
      setTimeout(() => setToast(null), 4000)
    } finally { setCharging(false) }
  }

  const filtered = products.filter(p =>
    p.current_stock > 0 &&
    (p.name.toLowerCase().includes(search.toLowerCase()) || p.sku.toLowerCase().includes(search.toLowerCase()))
  )

  if (loading) return <div className="flex items-center justify-center h-screen"><div className="w-8 h-8 border-2 border-yellow-400 border-t-transparent rounded-full animate-spin" /></div>

  return (
    <div className="flex h-screen overflow-hidden">
      <div className="flex-1 flex flex-col p-7 overflow-y-auto bg-stone-50">
        <div className="mb-5">
          <h1 className="font-display text-2xl font-bold text-stone-900 mb-4">Point of Sale</h1>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="🔍  Search products…"
            className="w-full bg-white border border-stone-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-yellow-400 shadow-sm" />
        </div>
        {toast && (
          <div className={`rounded-xl px-4 py-3 mb-4 text-sm font-semibold border ${toast.startsWith('Error') ? 'bg-red-50 border-red-200 text-red-700' : 'bg-green-50 border-green-200 text-green-700'}`}>
            {toast.startsWith('Error') ? '✕ ' : '✓ '}{toast}
          </div>
        )}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {filtered.map(p => (
            <button key={p.sku} onClick={() => addToCart(p)}
              className="bg-white border border-stone-200 rounded-2xl p-4 text-left hover:shadow-md hover:border-yellow-400 transition-all">
              <p className="text-xs font-mono text-stone-400 mb-1">{p.sku}</p>
              <p className="text-sm font-semibold text-stone-900 mb-2 leading-tight">{p.name}</p>
              <p className="text-base font-bold text-stone-900 mb-1">TZS {p.target_selling_price.toLocaleString()}</p>
              <p className={`text-xs font-medium ${p.current_stock < p.reorder_threshold ? 'text-red-500' : 'text-green-600'}`}>{p.current_stock} in stock</p>
            </button>
          ))}
        </div>
      </div>
      <div className="w-80 bg-white border-l border-stone-200 flex flex-col shrink-0">
        <div className="p-5 border-b border-stone-100 bg-stone-50">
          <h2 className="font-display text-lg font-bold text-stone-900">Current Order</h2>
          <p className="text-xs text-stone-400">{cartCount} item{cartCount !== 1 ? 's' : ''}</p>
        </div>
        <div className="flex-1 overflow-y-auto p-4">
          {cart.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-40 text-stone-300">
              <div className="text-4xl mb-2">🛍️</div>
              <p className="text-sm">Tap a product to add it</p>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {cart.map(item => (
                <div key={item.sku} className="flex items-center gap-2 bg-stone-50 rounded-xl p-3">
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-stone-900 truncate">{item.name}</p>
                    <p className="text-xs text-stone-400">TZS {item.target_selling_price.toLocaleString()} each</p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button onClick={() => updateQty(item.sku, item.qty - 1)} className="w-6 h-6 rounded-md border border-stone-200 bg-white text-sm flex items-center justify-center hover:bg-stone-100">−</button>
                    <span className="text-xs font-bold w-5 text-center">{item.qty}</span>
                    <button onClick={() => updateQty(item.sku, item.qty + 1)} className="w-6 h-6 rounded-md border border-stone-200 bg-white text-sm flex items-center justify-center hover:bg-stone-100">+</button>
                  </div>
                  <p className="text-xs font-bold text-stone-900 min-w-[60px] text-right">TZS {(item.target_selling_price * item.qty).toLocaleString()}</p>
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="p-4 border-t border-stone-100 bg-stone-50">
          <div className="mb-3">
            <label className="block text-xs font-semibold text-stone-400 uppercase tracking-wide mb-1.5">Campaign Tag</label>
            <select value={campaign} onChange={e => setCampaign(e.target.value)}
              className="w-full bg-white border border-stone-200 rounded-xl px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-yellow-400">
              <option value="">No campaign</option>
              {campaigns.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
            </select>
          </div>
          <div className="flex justify-between items-center mb-3">
            <span className="text-sm font-semibold text-stone-700">Total</span>
            <span className="font-display text-xl font-bold text-stone-900">TZS {total.toLocaleString()}</span>
          </div>
          <button onClick={handleCharge} disabled={!cart.length || charging}
            className="w-full py-3.5 rounded-xl font-bold text-sm transition-all disabled:bg-stone-200 disabled:text-stone-400"
            style={{ background: cart.length ? '#F5C518' : undefined, color: cart.length ? '#1C1917' : undefined }}>
            {charging ? 'Processing…' : `Charge TZS ${total.toLocaleString()}`}
          </button>
        </div>
      </div>
    </div>
  )
}
