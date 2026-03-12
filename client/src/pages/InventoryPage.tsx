import { useEffect, useState } from 'react'
import { fetchProducts, createProduct } from '@/api'

type ProductListItem = {
  sku: string
  name: string
  category: 'Owned' | 'Brand Collab'
  base_unit: string
  target_selling_price: number
  current_stock: number
  weighted_avg_cost: number
  reorder_threshold: number
}

type ProductForm = {
  sku: string
  name: string
  category: ProductListItem['category']
  base_unit: string
  target_selling_price: string
  reorder_threshold: string
}

const EMPTY: ProductForm = { sku: '', name: '', category: 'Owned', base_unit: 'piece', target_selling_price: '', reorder_threshold: '10' }

type ProductTextFieldKey = Exclude<keyof ProductForm, 'category'>

const PRODUCT_FIELDS: ReadonlyArray<{ label: string; key: ProductTextFieldKey; placeholder?: string; type?: string }> = [
  { label: 'SKU', key: 'sku', placeholder: 'MSK-01' },
  { label: 'Product Name', key: 'name', placeholder: 'Facial Mask' },
  { label: 'Base Unit', key: 'base_unit', placeholder: 'piece' },
  { label: 'Selling Price (TZS)', key: 'target_selling_price', placeholder: '3000', type: 'number' },
  { label: 'Reorder Threshold', key: 'reorder_threshold', placeholder: '10', type: 'number' },
]

const getErrorMessage = (e: unknown) => {
  const maybeAxios = e as { response?: { data?: { error?: string } } }
  return maybeAxios.response?.data?.error || 'Failed to create product.'
}

export default function InventoryPage() {
  const [products, setProducts] = useState<ProductListItem[]>([])
  const [loading, setLoading]   = useState(true)
  const [search, setSearch]     = useState('')
  const [showAdd, setShowAdd]   = useState(false)
  const [form, setForm]         = useState<ProductForm>(EMPTY)
  const [saving, setSaving]     = useState(false)
  const [formErr, setFormErr]   = useState<string | null>(null)

  useEffect(() => {
    fetchProducts().then(setProducts).finally(() => setLoading(false))
  }, [])

  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) || p.sku.toLowerCase().includes(search.toLowerCase())
  )

  const handleAdd = async () => {
    setFormErr(null)
    if (!form.sku || !form.name || !form.target_selling_price) { setFormErr('SKU, name and price are required.'); return }
    setSaving(true)
    try {
      const created = await createProduct({ ...form, target_selling_price: parseInt(form.target_selling_price), reorder_threshold: parseInt(form.reorder_threshold) })
      setProducts(prev => [...prev, created as ProductListItem])
      setShowAdd(false); setForm(EMPTY)
    } catch (e: unknown) {
      setFormErr(getErrorMessage(e))
    } finally { setSaving(false) }
  }

  if (loading) return <div className="flex items-center justify-center h-screen"><div className="w-8 h-8 border-2 border-yellow-400 border-t-transparent rounded-full animate-spin" /></div>

  return (
    <div className="p-10">
      <div className="flex justify-between items-start mb-7">
        <div>
          <h1 className="font-display text-3xl font-bold text-stone-900 mb-1">Inventory</h1>
          <p className="text-stone-400 text-sm">{products.length} products · {products.filter(p => p.current_stock < p.reorder_threshold).length} low stock</p>
        </div>
        <button onClick={() => setShowAdd(true)} className="bg-stone-900 text-white px-5 py-2.5 rounded-xl text-sm font-bold hover:bg-stone-700">+ Add Product</button>
      </div>
      <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
        <div className="p-4 border-b border-stone-100">
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name or SKU…"
            className="bg-stone-50 border border-stone-200 rounded-xl px-4 py-2 text-sm outline-none w-72 focus:ring-2 focus:ring-yellow-400" />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-stone-50">
                {['SKU','Product','Category','Stock','Avg Cost','Sell Price','Margin'].map(h => (
                  <th key={h} className="px-5 py-3 text-left text-xs font-semibold text-stone-400 uppercase tracking-wide border-b border-stone-100">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((p, i) => {
                const m   = p.weighted_avg_cost > 0 ? ((p.target_selling_price - p.weighted_avg_cost) / p.target_selling_price * 100).toFixed(1) : null
                const low = p.current_stock < p.reorder_threshold
                return (
                  <tr key={p.sku} className={`border-b border-stone-50 ${i % 2 === 0 ? 'bg-white' : 'bg-stone-50'}`}>
                    <td className="px-5 py-3.5 text-xs font-mono text-stone-400">{p.sku}</td>
                    <td className="px-5 py-3.5 text-sm font-semibold text-stone-900">{p.name}</td>
                    <td className="px-5 py-3.5">
                      <span className={`text-xs px-2.5 py-1 rounded-full font-semibold ${p.category === 'Owned' ? 'bg-yellow-100 text-yellow-700' : 'bg-stone-100 text-stone-500'}`}>{p.category}</span>
                    </td>
                    <td className="px-5 py-3.5 text-sm font-medium" style={{ color: low ? '#DC2626' : '#1C1917' }}>{p.current_stock} {low ? '⚠️' : ''}</td>
                    <td className="px-5 py-3.5 text-sm text-stone-500">{p.weighted_avg_cost.toLocaleString()}</td>
                    <td className="px-5 py-3.5 text-sm font-bold text-stone-900">{p.target_selling_price.toLocaleString()}</td>
                    <td className="px-5 py-3.5">
                      {m && <span className={`text-xs px-2.5 py-1 rounded-full font-semibold ${parseFloat(m) > 40 ? 'bg-green-100 text-green-700' : parseFloat(m) > 20 ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-600'}`}>{m}%</span>}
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
          <div className="bg-white rounded-2xl p-8 w-[480px] shadow-2xl">
            <h2 className="font-display text-xl font-bold text-stone-900 mb-6">Add New Product</h2>
            {formErr && <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700 mb-4">{formErr}</div>}
            <div className="flex flex-col gap-4">
              {PRODUCT_FIELDS.map(f => (
                <div key={f.key}>
                  <label className="block text-xs font-semibold text-stone-700 mb-1.5 uppercase tracking-wide">{f.label}</label>
                  <input value={String(form[f.key] ?? '')} onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))}
                    placeholder={f.placeholder} type={f.type || 'text'}
                    className="w-full border border-stone-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-yellow-400" />
                </div>
              ))}
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1.5 uppercase tracking-wide">Category</label>
                <select value={form.category} onChange={e => setForm(p => ({ ...p, category: e.target.value as ProductForm['category'] }))}
                  className="w-full border border-stone-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-yellow-400">
                  <option>Owned</option><option>Brand Collab</option>
                </select>
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => { setShowAdd(false); setFormErr(null) }} className="flex-1 py-3 border border-stone-200 rounded-xl text-sm text-stone-500">Cancel</button>
              <button onClick={handleAdd} disabled={saving} className="flex-1 py-3 bg-stone-900 text-white rounded-xl text-sm font-bold disabled:bg-stone-300">{saving ? 'Saving…' : 'Add Product'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
