import { useState, useEffect } from 'react'
import { useCategories, useCategory } from '@/hooks/useCategories'
import { useCreateProduct, useUpdateProduct } from '@/hooks/useProducts'
import DynamicAttributeField from '@/components/common/DynamicAttributeField'
import Modal from '@/components/common/Modal'

const UNITS = ['unidad', 'kg', 'gramo', 'litro', 'ml', 'caja', 'paquete', 'metro', 'cm', 'par']

const emptyForm = {
  name: '', sku: '', barcode: '', description: '',
  category_id: '', cost_price: '', sale_price: '',
  unit: 'unidad', min_stock: 0, is_active: true,
  attributes: {},
}

export default function ProductForm({ isOpen, onClose, product }) {
  const isEditing = !!product
  const [form, setForm]   = useState(emptyForm)
  const [errors, setErrors] = useState({})

  const { data: categories = [] } = useCategories()
  const { data: categoryDetail }  = useCategory(form.category_id || null)

  const createMutation = useCreateProduct()
  const updateMutation = useUpdateProduct()
  const isSaving = createMutation.isPending || updateMutation.isPending

  // Cargar datos al editar
  useEffect(() => {
    if (product) {
      setForm({
        name:        product.name        ?? '',
        sku:         product.sku         ?? '',
        barcode:     product.barcode     ?? '',
        description: product.description ?? '',
        category_id: product.category_id ?? '',
        cost_price:  product.cost_price  ?? '',
        sale_price:  product.sale_price  ?? '',
        unit:        product.unit        ?? 'unidad',
        min_stock:   product.min_stock   ?? 0,
        is_active:   product.is_active   ?? true,
        attributes:  product.attributes  ?? {},
      })
    } else {
      setForm(emptyForm)
    }
    setErrors({})
  }, [product, isOpen])

  const set = (key, val) => setForm(f => ({ ...f, [key]: val }))

  const setAttr = (key, val) =>
    setForm(f => ({ ...f, attributes: { ...f.attributes, [key]: val } }))

  const validate = () => {
    const e = {}
    if (!form.name.trim())    e.name        = 'Nombre requerido'
    if (!form.sku.trim())     e.sku         = 'SKU requerido'
    if (!form.category_id)    e.category_id = 'Categoría requerida'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return

    const payload = {
      ...form,
      cost_price: Number(form.cost_price) || 0,
      sale_price: Number(form.sale_price) || 0,
      min_stock:  Number(form.min_stock)  || 0,
    }

    try {
      if (isEditing) {
        await updateMutation.mutateAsync({ id: product.id, ...payload })
      } else {
        await createMutation.mutateAsync(payload)
      }
      onClose()
    } catch (err) {
      const apiErrors = err.response?.data?.errors ?? {}
      setErrors(apiErrors)
    }
  }

  const attributeDefinitions = categoryDetail?.attribute_definitions ?? []

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Editar Producto' : 'Nuevo Producto'}
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-5">

        {/* Información básica */}
        <section>
          <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
            Información básica
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Nombre <span className="text-red-500">*</span>
              </label>
              <input
                className={`input-field ${errors.name ? 'border-red-400' : ''}`}
                value={form.name}
                onChange={e => set('name', e.target.value)}
                placeholder="Nombre del producto"
              />
              {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                SKU <span className="text-red-500">*</span>
              </label>
              <input
                className={`input-field ${errors.sku ? 'border-red-400' : ''}`}
                value={form.sku}
                onChange={e => set('sku', e.target.value.toUpperCase())}
                placeholder="ej: PROD-001"
              />
              {errors.sku && <p className="text-xs text-red-500 mt-1">{errors.sku}</p>}
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Código de barras</label>
              <input
                className="input-field"
                value={form.barcode}
                onChange={e => set('barcode', e.target.value)}
                placeholder="Opcional"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Categoría <span className="text-red-500">*</span>
              </label>
              <select
                className={`input-field ${errors.category_id ? 'border-red-400' : ''}`}
                value={form.category_id}
                onChange={e => set('category_id', e.target.value)}
              >
                <option value="">Seleccionar categoría...</option>
                {categories.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
              {errors.category_id && <p className="text-xs text-red-500 mt-1">{errors.category_id}</p>}
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Unidad de medida</label>
              <select
                className="input-field"
                value={form.unit}
                onChange={e => set('unit', e.target.value)}
              >
                {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-gray-600 mb-1">Descripción</label>
              <textarea
                className="input-field resize-none"
                rows={2}
                value={form.description}
                onChange={e => set('description', e.target.value)}
                placeholder="Descripción opcional"
              />
            </div>
          </div>
        </section>

        {/* Precios y stock */}
        <section>
          <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
            Precios y stock
          </h3>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Precio costo</label>
              <input
                type="number" min="0" step="0.01"
                className="input-field"
                value={form.cost_price}
                onChange={e => set('cost_price', e.target.value)}
                placeholder="0.00"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Precio venta</label>
              <input
                type="number" min="0" step="0.01"
                className="input-field"
                value={form.sale_price}
                onChange={e => set('sale_price', e.target.value)}
                placeholder="0.00"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Stock mínimo</label>
              <input
                type="number" min="0"
                className="input-field"
                value={form.min_stock}
                onChange={e => set('min_stock', e.target.value)}
              />
            </div>
          </div>
        </section>

        {/* Atributos dinámicos de la categoría */}
        {attributeDefinitions.length > 0 && (
          <section>
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
              Atributos de {categoryDetail?.name}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {attributeDefinitions.map(def => (
                <DynamicAttributeField
                  key={def.key}
                  definition={def}
                  value={form.attributes[def.key]}
                  onChange={setAttr}
                />
              ))}
            </div>
          </section>
        )}

        {/* Estado */}
        <div className="flex items-center gap-3 pt-1">
          <input
            type="checkbox"
            id="is_active"
            checked={form.is_active}
            onChange={e => set('is_active', e.target.checked)}
            className="w-4 h-4 rounded text-brand-600"
          />
          <label htmlFor="is_active" className="text-sm text-gray-600">Producto activo</label>
        </div>

        {/* Acciones */}
        <div className="flex justify-end gap-3 pt-2 border-t border-gray-100">
          <button type="button" onClick={onClose} className="btn-secondary">Cancelar</button>
          <button type="submit" disabled={isSaving} className="btn-primary disabled:opacity-60">
            {isSaving ? 'Guardando...' : isEditing ? 'Actualizar' : 'Crear Producto'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
