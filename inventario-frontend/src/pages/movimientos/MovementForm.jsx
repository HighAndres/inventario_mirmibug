import { useState, useEffect } from 'react'
import { useCreateMovement } from '@/hooks/useMovements'
import { useProducts } from '@/hooks/useProducts'
import { useWarehouses } from '@/hooks/useWarehouses'
import Modal from '@/components/common/Modal'
import {
  ArrowUpRight, ArrowDownRight, ArrowLeftRight,
  SlidersHorizontal, RotateCcw
} from 'lucide-react'

const TIPOS = [
  { value: 'entrada',       label: 'Entrada',       icon: ArrowUpRight,      color: 'text-green-600 border-green-200 bg-green-50',  activeColor: 'border-green-500 bg-green-500 text-white' },
  { value: 'salida',        label: 'Salida',        icon: ArrowDownRight,    color: 'text-red-600 border-red-200 bg-red-50',        activeColor: 'border-red-500 bg-red-500 text-white' },
  { value: 'transferencia', label: 'Transferencia', icon: ArrowLeftRight,    color: 'text-blue-600 border-blue-200 bg-blue-50',     activeColor: 'border-blue-500 bg-blue-500 text-white' },
  { value: 'ajuste',        label: 'Ajuste',        icon: SlidersHorizontal, color: 'text-yellow-600 border-yellow-200 bg-yellow-50', activeColor: 'border-yellow-500 bg-yellow-500 text-white' },
  { value: 'devolucion',    label: 'Devolución',    icon: RotateCcw,         color: 'text-purple-600 border-purple-200 bg-purple-50', activeColor: 'border-purple-500 bg-purple-500 text-white' },
]

const emptyForm = {
  type: 'entrada',
  product_id: '',
  warehouse_id: '',
  destination_warehouse_id: '',
  quantity: '',
  unit_cost: '',
  document_ref: '',
  notes: '',
}

const PLACEHOLDERS = {
  entrada:       'ej: Factura compra #001',
  salida:        'ej: Orden de venta #045',
  transferencia: 'ej: Traslado a sucursal norte',
  ajuste:        'ej: Conteo físico mensual',
  devolucion:    'ej: Devolución cliente #012',
}

export default function MovementForm({ isOpen, onClose, defaultType }) {
  const [form, setForm]     = useState({ ...emptyForm, type: defaultType ?? 'entrada' })
  const [errors, setErrors] = useState({})

  const { data: productsData } = useProducts({ per_page: 200, active: true })
  const { data: warehouses = [] } = useWarehouses()
  const createMutation = useCreateMovement()

  const products = productsData?.data ?? []

  useEffect(() => {
    if (isOpen) setForm({ ...emptyForm, type: defaultType ?? 'entrada' })
    setErrors({})
  }, [isOpen, defaultType])

  const set = (key, val) => setForm(f => ({ ...f, [key]: val }))

  // Producto seleccionado — para mostrar stock actual
  const selectedProduct = products.find(p => String(p.id) === String(form.product_id))

  const validate = () => {
    const e = {}
    if (!form.product_id)   e.product_id   = 'Selecciona un producto'
    if (!form.warehouse_id) e.warehouse_id  = 'Selecciona un almacén'
    if (!form.quantity || Number(form.quantity) <= 0) e.quantity = 'Cantidad inválida'
    if (form.type === 'transferencia' && !form.destination_warehouse_id)
      e.destination_warehouse_id = 'Selecciona almacén destino'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return

    const payload = {
      type:         form.type,
      product_id:   Number(form.product_id),
      warehouse_id: Number(form.warehouse_id),
      quantity:     Number(form.quantity),
      unit_cost:    form.unit_cost ? Number(form.unit_cost) : undefined,
      document_ref: form.document_ref || undefined,
      notes:        form.notes || undefined,
      destination_warehouse_id: form.destination_warehouse_id
        ? Number(form.destination_warehouse_id)
        : undefined,
    }

    try {
      await createMutation.mutateAsync(payload)
      onClose()
    } catch (err) {
      const msg = err.response?.data?.message
      if (msg) setErrors({ general: msg })
    }
  }

  const tipoActual = TIPOS.find(t => t.value === form.type)

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Registrar Movimiento" size="lg">
      <form onSubmit={handleSubmit} className="space-y-5">

        {/* Selector de tipo */}
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-2">Tipo de movimiento</label>
          <div className="grid grid-cols-5 gap-2">
            {TIPOS.map(({ value, label, icon: Icon, color, activeColor }) => (
              <button
                key={value}
                type="button"
                onClick={() => set('type', value)}
                className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border-2 transition-all text-xs font-medium ${
                  form.type === value ? activeColor : color
                }`}
              >
                <Icon size={18} />
                <span className="leading-tight text-center">{label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Error general (ej: stock insuficiente) */}
        {errors.general && (
          <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-700">
            {errors.general}
          </div>
        )}

        {/* Producto */}
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">
            Producto <span className="text-red-500">*</span>
          </label>
          <select
            className={`input-field ${errors.product_id ? 'border-red-400' : ''}`}
            value={form.product_id}
            onChange={e => set('product_id', e.target.value)}
          >
            <option value="">Seleccionar producto...</option>
            {products.map(p => (
              <option key={p.id} value={p.id}>
                {p.name} — SKU: {p.sku}
              </option>
            ))}
          </select>
          {errors.product_id && <p className="text-xs text-red-500 mt-1">{errors.product_id}</p>}

          {/* Stock actual del producto */}
          {selectedProduct && (
            <div className="mt-2 flex items-center gap-4 text-xs text-gray-500 bg-gray-50 rounded-lg px-3 py-2">
              <span>Stock actual: <strong className="text-gray-700">{selectedProduct.total_stock} {selectedProduct.unit}</strong></span>
              <span>Stock mínimo: <strong className="text-gray-700">{selectedProduct.min_stock}</strong></span>
              {selectedProduct.is_critical && (
                <span className="text-red-600 font-medium">⚠ Crítico</span>
              )}
            </div>
          )}
        </div>

        {/* Almacenes */}
        <div className={`grid gap-4 ${form.type === 'transferencia' ? 'grid-cols-2' : 'grid-cols-1'}`}>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              {form.type === 'transferencia' ? 'Almacén origen' : 'Almacén'}
              <span className="text-red-500"> *</span>
            </label>
            <select
              className={`input-field ${errors.warehouse_id ? 'border-red-400' : ''}`}
              value={form.warehouse_id}
              onChange={e => set('warehouse_id', e.target.value)}
            >
              <option value="">Seleccionar almacén...</option>
              {warehouses.map(w => (
                <option key={w.id} value={w.id}>{w.name} ({w.code})</option>
              ))}
            </select>
            {errors.warehouse_id && <p className="text-xs text-red-500 mt-1">{errors.warehouse_id}</p>}
          </div>

          {form.type === 'transferencia' && (
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Almacén destino <span className="text-red-500">*</span>
              </label>
              <select
                className={`input-field ${errors.destination_warehouse_id ? 'border-red-400' : ''}`}
                value={form.destination_warehouse_id}
                onChange={e => set('destination_warehouse_id', e.target.value)}
              >
                <option value="">Seleccionar destino...</option>
                {warehouses
                  .filter(w => String(w.id) !== String(form.warehouse_id))
                  .map(w => (
                    <option key={w.id} value={w.id}>{w.name} ({w.code})</option>
                  ))
                }
              </select>
              {errors.destination_warehouse_id && (
                <p className="text-xs text-red-500 mt-1">{errors.destination_warehouse_id}</p>
              )}
            </div>
          )}
        </div>

        {/* Cantidad + costo */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              {form.type === 'ajuste' ? 'Nuevo stock (valor absoluto)' : 'Cantidad'}
              <span className="text-red-500"> *</span>
            </label>
            <input
              type="number"
              min="0.001"
              step="0.001"
              className={`input-field ${errors.quantity ? 'border-red-400' : ''}`}
              value={form.quantity}
              onChange={e => set('quantity', e.target.value)}
              placeholder="0"
            />
            {errors.quantity && <p className="text-xs text-red-500 mt-1">{errors.quantity}</p>}
          </div>

          {(form.type === 'entrada' || form.type === 'devolucion') && (
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Costo unitario</label>
              <input
                type="number"
                min="0"
                step="0.01"
                className="input-field"
                value={form.unit_cost}
                onChange={e => set('unit_cost', e.target.value)}
                placeholder="0.00"
              />
            </div>
          )}
        </div>

        {/* Referencia + notas */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Referencia del documento
            </label>
            <input
              className="input-field"
              value={form.document_ref}
              onChange={e => set('document_ref', e.target.value)}
              placeholder={PLACEHOLDERS[form.type]}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Notas</label>
            <input
              className="input-field"
              value={form.notes}
              onChange={e => set('notes', e.target.value)}
              placeholder="Observaciones opcionales"
            />
          </div>
        </div>

        {/* Resumen del movimiento */}
        {selectedProduct && form.quantity && Number(form.quantity) > 0 && (
          <div className={`rounded-xl p-4 text-sm border ${
            form.type === 'entrada'  ? 'bg-green-50 border-green-200' :
            form.type === 'salida'   ? 'bg-red-50 border-red-200' :
            'bg-blue-50 border-blue-200'
          }`}>
            <p className="font-medium text-gray-700 mb-1">Resumen del movimiento</p>
            <p className="text-xs text-gray-600">
              {form.type === 'ajuste'
                ? `Stock de "${selectedProduct.name}" quedará en ${form.quantity} ${selectedProduct.unit}`
                : form.type === 'transferencia'
                ? `Se moverán ${form.quantity} ${selectedProduct.unit} de ${selectedProduct.name}`
                : `Stock pasará de ${selectedProduct.total_stock} → ${
                    form.type === 'entrada' || form.type === 'devolucion'
                      ? Number(selectedProduct.total_stock) + Number(form.quantity)
                      : Number(selectedProduct.total_stock) - Number(form.quantity)
                  } ${selectedProduct.unit}`
              }
            </p>
          </div>
        )}

        {/* Acciones */}
        <div className="flex justify-end gap-3 pt-2 border-t border-gray-100">
          <button type="button" onClick={onClose} className="btn-secondary">Cancelar</button>
          <button
            type="submit"
            disabled={createMutation.isPending}
            className="btn-primary disabled:opacity-60"
          >
            {createMutation.isPending ? 'Registrando...' : `Registrar ${tipoActual?.label}`}
          </button>
        </div>
      </form>
    </Modal>
  )
}
