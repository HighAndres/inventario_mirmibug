import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Plus, Trash2, ChevronDown, ArrowLeft, Save } from 'lucide-react'
import { useCustomers } from '@/hooks/useCustomers'
import { useWarehouses } from '@/hooks/useWarehouses'
import { useProducts } from '@/hooks/useProducts'
import { useCreateSaleOrder, useUpdateSaleOrder, useSaleOrder } from '@/hooks/useSaleOrders'

/* ── helpers ─────────────────────────────────────────────────── */
const newLine = () => ({
  _key:        Math.random().toString(36).slice(2),
  product_id:  '',
  description: '',
  quantity:    1,
  unit_price:  '',
  discount:    0,
  subtotal:    0,
})

function calcLine(line) {
  const qty   = Number(line.quantity)   || 0
  const price = Number(line.unit_price) || 0
  const disc  = Number(line.discount)   || 0
  const base  = qty * price
  return { ...line, subtotal: base * (1 - disc / 100) }
}

function calcTotals(lines, taxRate, orderDiscount) {
  const subtotal  = lines.reduce((s, l) => s + (l.subtotal ?? 0), 0)
  const disc      = Number(orderDiscount) || 0
  const taxable   = subtotal - disc
  const taxAmount = taxable * (Number(taxRate) / 100)
  const total     = taxable + taxAmount
  return { subtotal, taxAmount, total }
}

function fmt(n) {
  return Number(n ?? 0).toLocaleString('es-MX', { style: 'currency', currency: 'MXN' })
}

/* ── Product selector ────────────────────────────────────────── */
function ProductSelect({ value, onChange, products }) {
  const [q, setQ]       = useState('')
  const [open, setOpen] = useState(false)
  const selected = products.find(p => String(p.id) === String(value))
  const filtered = q
    ? products.filter(p =>
        p.name.toLowerCase().includes(q.toLowerCase()) ||
        (p.sku ?? '').toLowerCase().includes(q.toLowerCase())
      )
    : products

  const pick = (p) => { onChange(p); setQ(''); setOpen(false) }

  return (
    <div className="relative">
      <input
        className="input-field text-xs"
        placeholder="Buscar producto..."
        value={open ? q : (selected ? `${selected.sku ? selected.sku + ' · ' : ''}${selected.name}` : '')}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 180)}
        onChange={e => { setQ(e.target.value); if (!open) setOpen(true) }}
      />
      {open && filtered.length > 0 && (
        <ul className="absolute z-30 left-0 right-0 top-full mt-1 max-h-48 overflow-y-auto bg-white border border-gray-200 rounded-lg shadow-lg text-xs">
          {filtered.slice(0, 40).map(p => (
            <li key={p.id} onMouseDown={() => pick(p)}
              className="flex items-center justify-between px-3 py-2 hover:bg-brand-50 cursor-pointer"
            >
              <span className="font-medium text-gray-800">{p.name}</span>
              <div className="flex items-center gap-3 text-gray-400">
                {p.sku && <span className="font-mono">{p.sku}</span>}
                {p.price != null && <span>{fmt(p.price)}</span>}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

/* ── Main ─────────────────────────────────────────────────────── */
export default function NuevaSalida() {
  const navigate  = useNavigate()
  const { id }    = useParams()
  const isEditing = !!id

  const { data: customers  = [] }      = useCustomers()
  const { data: warehouses = [] }      = useWarehouses()
  const { data: productsData = {} }    = useProducts({ per_page: 500 })
  const products = productsData.data ?? productsData ?? []

  const { data: existingOrder, isLoading: loadingOrder } = useSaleOrder(id)

  const createM = useCreateSaleOrder()
  const updateM = useUpdateSaleOrder()
  const saving  = createM.isPending || updateM.isPending

  const [form, setForm] = useState({
    customer_id:   '',
    warehouse_id:  '',
    order_date:    new Date().toISOString().slice(0, 10),
    delivery_date: '',
    tax_rate:      16,
    discount:      0,
    notes:         '',
  })
  const [lines,  setLines]  = useState([newLine()])
  const [errors, setErrors] = useState({})

  useEffect(() => {
    if (existingOrder) {
      setForm({
        customer_id:   existingOrder.customer_id  ?? '',
        warehouse_id:  existingOrder.warehouse_id ?? '',
        order_date:    existingOrder.order_date?.slice(0, 10)    ?? '',
        delivery_date: existingOrder.delivery_date?.slice(0, 10) ?? '',
        tax_rate:      existingOrder.tax_rate  ?? 16,
        discount:      existingOrder.discount  ?? 0,
        notes:         existingOrder.notes     ?? '',
      })
      if (existingOrder.items?.length) {
        setLines(existingOrder.items.map(i => ({
          _key:        String(i.id),
          product_id:  i.product_id ?? '',
          description: i.description ?? '',
          quantity:    i.quantity,
          unit_price:  i.unit_price,
          discount:    i.discount ?? 0,
          subtotal:    Number(i.total),
        })))
      }
    }
  }, [existingOrder])

  const setF = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const updateLine = (key, field, value) =>
    setLines(ls => ls.map(l => l._key !== key ? l : calcLine({ ...l, [field]: value })))

  const pickProduct = (key, product) =>
    setLines(ls => ls.map(l => l._key !== key ? l : calcLine({
      ...l,
      product_id:  product.id,
      description: product.name,
      unit_price:  product.sale_price ?? product.cost_price ?? '',
    })))

  const addLine    = ()    => setLines(ls => [...ls, newLine()])
  const removeLine = (key) => setLines(ls => ls.filter(l => l._key !== key))

  const { subtotal, taxAmount, total } = calcTotals(lines, form.tax_rate, form.discount)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrors({})
    const payload = {
      ...form,
      items: lines
        .filter(l => l.product_id || l.description)
        .map(({ _key, subtotal: _s, ...rest }) => rest),
    }
    try {
      if (isEditing) await updateM.mutateAsync({ id, ...payload })
      else           await createM.mutateAsync(payload)
      navigate('/ordenes-salida')
    } catch (err) {
      setErrors(err.response?.data?.errors ?? { general: err.response?.data?.message ?? 'Error al guardar' })
    }
  }

  if (isEditing && loadingOrder) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="w-8 h-8 border-2 border-brand-200 border-t-brand-600 rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      {/* Back + title */}
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/ordenes-salida')} className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors">
          <ArrowLeft size={18} />
        </button>
        <div>
          <h2 className="text-base font-semibold text-gray-800">
            {isEditing ? 'Editar Orden de Salida' : 'Nueva Orden de Salida'}
          </h2>
          <p className="text-xs text-gray-500">Completa los datos del pedido</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {errors.general && (
          <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-700">{errors.general}</div>
        )}

        {/* Header info */}
        <div className="card p-5">
          <h3 className="text-sm font-semibold text-gray-700 mb-4">Información general</h3>
          <div className="grid grid-cols-2 gap-4">

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Cliente <span className="text-red-500">*</span></label>
              <div className="relative">
                <select required className="input-field pr-8 appearance-none" value={form.customer_id} onChange={e => setF('customer_id', e.target.value)}>
                  <option value="">Seleccionar cliente</option>
                  {customers.filter(c => c.is_active).map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                <ChevronDown size={13} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              </div>
              {errors.customer_id && <p className="text-red-500 text-xs mt-1">{errors.customer_id[0]}</p>}
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Almacén de salida <span className="text-red-500">*</span></label>
              <div className="relative">
                <select required className="input-field pr-8 appearance-none" value={form.warehouse_id} onChange={e => setF('warehouse_id', e.target.value)}>
                  <option value="">Seleccionar almacén</option>
                  {warehouses.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
                </select>
                <ChevronDown size={13} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              </div>
              {errors.warehouse_id && <p className="text-red-500 text-xs mt-1">{errors.warehouse_id[0]}</p>}
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Fecha de orden</label>
              <input type="date" className="input-field" value={form.order_date} onChange={e => setF('order_date', e.target.value)} />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Fecha de entrega prometida</label>
              <input type="date" className="input-field" value={form.delivery_date} onChange={e => setF('delivery_date', e.target.value)} />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">IVA (%)</label>
              <input type="number" min="0" max="100" step="0.01" className="input-field" value={form.tax_rate} onChange={e => setF('tax_rate', e.target.value)} />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Descuento global</label>
              <input type="number" min="0" step="0.01" className="input-field" placeholder="0.00" value={form.discount} onChange={e => setF('discount', e.target.value)} />
            </div>
            <div className="col-span-2">
              <label className="block text-xs font-medium text-gray-600 mb-1">Notas</label>
              <input className="input-field" placeholder="Instrucciones de entrega, condiciones..." value={form.notes} onChange={e => setF('notes', e.target.value)} />
            </div>
          </div>
        </div>

        {/* Line items */}
        <div className="card overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
            <h3 className="text-sm font-semibold text-gray-700">Productos a despachar</h3>
            <button type="button" onClick={addLine} className="btn-secondary text-xs flex items-center gap-1.5 py-1.5">
              <Plus size={13} /> Agregar línea
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-left px-4 py-2.5 text-xs font-medium text-gray-500 w-1/3">Producto</th>
                  <th className="text-left px-4 py-2.5 text-xs font-medium text-gray-500">Descripción</th>
                  <th className="text-right px-4 py-2.5 text-xs font-medium text-gray-500 w-20">Cant.</th>
                  <th className="text-right px-4 py-2.5 text-xs font-medium text-gray-500 w-28">Precio</th>
                  <th className="text-right px-4 py-2.5 text-xs font-medium text-gray-500 w-20">Desc%</th>
                  <th className="text-right px-4 py-2.5 text-xs font-medium text-gray-500 w-28">Subtotal</th>
                  <th className="px-4 py-2.5 w-10" />
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {lines.map((line) => (
                  <tr key={line._key} className="group">
                    <td className="px-4 py-2">
                      <ProductSelect value={line.product_id} products={products} onChange={(p) => pickProduct(line._key, p)} />
                    </td>
                    <td className="px-4 py-2">
                      <input className="input-field text-xs" placeholder="Descripción" value={line.description} onChange={e => updateLine(line._key, 'description', e.target.value)} />
                    </td>
                    <td className="px-4 py-2">
                      <input type="number" min="0.001" step="any" className="input-field text-xs text-right" value={line.quantity} onChange={e => updateLine(line._key, 'quantity', e.target.value)} />
                    </td>
                    <td className="px-4 py-2">
                      <input type="number" min="0" step="0.01" className="input-field text-xs text-right" placeholder="0.00" value={line.unit_price} onChange={e => updateLine(line._key, 'unit_price', e.target.value)} />
                    </td>
                    <td className="px-4 py-2">
                      <input type="number" min="0" max="100" step="0.1" className="input-field text-xs text-right" placeholder="0" value={line.discount} onChange={e => updateLine(line._key, 'discount', e.target.value)} />
                    </td>
                    <td className="px-4 py-2 text-right font-medium text-gray-700 text-xs">{fmt(line.subtotal)}</td>
                    <td className="px-4 py-2">
                      {lines.length > 1 && (
                        <button type="button" onClick={() => removeLine(line._key)} className="p-1 text-gray-300 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100">
                          <Trash2 size={13} />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals */}
          <div className="border-t border-gray-100 px-5 py-4">
            <div className="flex justify-end">
              <div className="w-64 space-y-2 text-sm">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span><span>{fmt(subtotal)}</span>
                </div>
                {Number(form.discount) > 0 && (
                  <div className="flex justify-between text-emerald-600">
                    <span>Descuento</span><span>- {fmt(form.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-gray-600">
                  <span>IVA ({form.tax_rate}%)</span><span>{fmt(taxAmount)}</span>
                </div>
                <div className="flex justify-between font-semibold text-gray-800 text-base pt-2 border-t border-gray-200">
                  <span>Total</span><span>{fmt(total)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between">
          <button type="button" onClick={() => navigate('/ordenes-salida')} className="btn-secondary">Cancelar</button>
          <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2 disabled:opacity-60">
            <Save size={15} />
            {saving ? 'Guardando...' : isEditing ? 'Actualizar Orden' : 'Crear Orden'}
          </button>
        </div>
      </form>
    </div>
  )
}
