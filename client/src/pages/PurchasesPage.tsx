import { useEffect, useState } from 'react'
import { fetchPurchases, fetchProducts, createPurchase, markArrived } from '@/api'
import type { Product, Purchase } from '@/types'

type PurchaseForm = {
  sku: string
  supplier: string
  quantity_base_units: string
  total_product_cost: string
  transport_cost: string
  expected_arrival_date: string
}

const EMPTY: PurchaseForm = { sku: '', supplier: '', quantity_base_units: '', total_product_cost: '', transport_cost: '0', expected_arrival_date: '' }

type PurchaseFieldKey = Exclude<keyof PurchaseForm, 'sku'>

const PURCHASE_FIELDS: ReadonlyArray<{ label: string; key: PurchaseFieldKey; placeholder?: string; type?: string }> = [
  { label: 'Supplier', key: 'supplier', placeholder: 'China Warehouse A' },
  { label: 'Quantity', key: 'quantity_base_units', placeholder: '250', type: 'number' },
  { label: 'Total Product Cost (TZS)', key: 'total_product_cost', placeholder: '30000', type: 'number' },
  { label: 'Transport / Shipping (TZS)', key: 'transport_cost', placeholder: '2500', type: 'number' },
  { label: 'Expected Arrival', key: 'expected_arrival_date', type: 'date' },
]

const getErrorMessage = (e: unknown) => {
  const maybeAxios = e as { response?: { data?: { error?: string } } }
  return maybeAxios.response?.data?.error || 'Failed to log purchase.'
}

export default function PurchasesPage() {
  const [purchases, setPurchases] = useState<Purchase[]>([])
  const [products, setProducts]   = useState<Product[]>([])
  const [loading, setLoading]     = useState(true)
  const [showAdd, setShowAdd]     = useState(false)
  const [form, setForm]           = useState<PurchaseForm>(EMPTY)
  const [saving, setSaving]       = useState(false)
  const [formErr, setFormErr]     = useState<string | null>(null)

  useEffect(() => {
    Promise.all([fetchPurchases(), fetchProducts()])
      .then(([p, pr]) => { setPurchases(p); setProducts(pr) })
      .finally(() => setLoading(false))
  }, [])

  const luc = () => {
    const q = parseInt(form.quantity_base_units)
    if (!q || q <= 0) return null
    return Math.round((parseInt(form.total_product_cost || '0') + parseInt(form.transport_cost || '0')) / q)
  }

  const handleAdd = async () => {
    setFormErr(null)
    if (!form.sku || !form.quantity_base_units || !form.total_product_cost) { setFormErr('SKU, quantity and cost are required.'); return }
    setSaving(true)
    try {
      const created = await createPurchase({ ...form, quantity_base_units: parseInt(form.quantity_base_units), total_product_cost: parseInt(form.total_product_cost), transport_cost: parseInt(form.transport_cost || '0') })
      setPurchases(prev => [created, ...prev])
      setShowAdd(false); setForm(EMPTY)
    } catch (e: unknown) {
      setFormErr(getErrorMessage(e))
    } finally { setSaving(false) }
  }

  const handleArrive = async (id: number) => {
    try {
      await markArrived(id)
      setPurchases(prev => prev.map(p => p.id === id ? { ...p, status: 'Arrived' } : p))
    } catch { return }
  }

  if (loading) return <div className="flex items-center justify-center h-screen"><div className="w-8 h-8 border-2 border-yellow-400 border-t-transparent rounded-full animate-spin" /></div>

  return (
    <div className="p-10">
      <div className="flex justify-between items-start mb-7">
        <div>
          <h1 className="font-display text-3xl font-bold text-stone-900 mb-1">Purchases</h1>
          <p className="text-stone-400 text-sm">{purchases.filter(p => p.status === 'Pending').length} pending · {purchases.length} total</p>
        </div>
        <button onClick={() => setShowAdd(true)} className="bg-stone-900 text-white px-5 py-2.5 rounded-xl text-sm font-bold hover:bg-stone-700">+ Log Purchase</button>
      </div>
      <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-stone-50">
                {['#','Product','Supplier','Qty','Product Cost','Shipping','Landed Cost','Date','Status',''].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-stone-400 uppercase tracking-wide border-b border-stone-100">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {purchases.map((p, i) => {
                const prod = products.find(pr => pr.sku === p.sku)
                return (
                  <tr key={p.id} className={`border-b border-stone-50 ${i % 2 === 0 ? 'bg-white' : 'bg-stone-50'}`}>
                    <td className="px-4 py-3.5 text-xs text-stone-400">#{p.id}</td>
                    <td className="px-4 py-3.5"><p className="text-sm font-semibold text-stone-900">{prod?.name || p.sku}</p><p className="text-xs font-mono text-stone-400">{p.sku}</p></td>
                    <td className="px-4 py-3.5 text-sm text-stone-500">{p.supplier}</td>
                    <td className="px-4 py-3.5 text-sm font-medium">{p.quantity_base_units.toLocaleString()}</td>
                    <td className="px-4 py-3.5 text-sm text-stone-500">TZS {p.total_product_cost.toLocaleString()}</td>
                    <td className="px-4 py-3.5 text-sm text-stone-500">TZS {p.transport_cost.toLocaleString()}</td>
                    <td className="px-4 py-3.5 text-sm font-bold text-stone-900">TZS {p.landed_unit_cost.toLocaleString()}</td>
                    <td className="px-4 py-3.5 text-xs text-stone-400">{new Date(p.purchase_date).toLocaleDateString()}</td>
                    <td className="px-4 py-3.5">
                      <span className={`text-xs px-2.5 py-1 rounded-full font-semibold ${p.status === 'Arrived' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>{p.status}</span>
                    </td>
                    <td className="px-4 py-3.5">
                      {p.status === 'Pending' && (
                        <button onClick={() => handleArrive(p.id)} className="text-xs px-3 py-1.5 border border-green-500 text-green-600 bg-green-50 rounded-lg font-semibold hover:bg-green-100">✓ Mark Arrived</button>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
      {showAdd && (
        <div className="fixed inset-0 bg-stone-900/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-8 w-[500px] shadow-2xl">
            <h2 className="font-display text-xl font-bold text-stone-900 mb-2">Log New Purchase</h2>
            <p className="text-sm text-stone-400 mb-4">Landed cost calculated automatically.</p>
            {luc() !== null && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-xl px-4 py-3 mb-4">
                <p className="text-sm font-semibold text-yellow-800">Landed Unit Cost = TZS {luc()!.toLocaleString()}</p>
                <p className="text-xs text-yellow-600">(Product Cost + Shipping) ÷ Quantity</p>
              </div>
            )}
            {formErr && <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700 mb-4">{formErr}</div>}
            <div className="flex flex-col gap-4">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1.5 uppercase tracking-wide">Product SKU</label>
                <select value={form.sku} onChange={e => setForm(p => ({ ...p, sku: e.target.value }))}
                  className="w-full border border-stone-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-yellow-400">
                  <option value="">Select a product…</option>
                  {products.map(p => <option key={p.sku} value={p.sku}>{p.sku} — {p.name}</option>)}
                </select>
              </div>
              {PURCHASE_FIELDS.map(f => (
                <div key={f.key}>
                  <label className="block text-xs font-semibold text-stone-700 mb-1.5 uppercase tracking-wide">{f.label}</label>
                  <input value={form[f.key]} onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))}
                    placeholder={f.placeholder} type={f.type || 'text'}
                    className="w-full border border-stone-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-yellow-400" />
                </div>
              ))}
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => { setShowAdd(false); setFormErr(null) }} className="flex-1 py-3 border border-stone-200 rounded-xl text-sm text-stone-500">Cancel</button>
              <button onClick={handleAdd} disabled={saving} className="flex-1 py-3 bg-stone-900 text-white rounded-xl text-sm font-bold disabled:bg-stone-300">{saving ? 'Saving…' : 'Log Purchase'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
