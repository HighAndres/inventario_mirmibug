import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Search, Filter, Pencil, Trash2, AlertTriangle, Package, ChevronLeft, ChevronRight, Upload } from 'lucide-react'
import { useProducts, useDeleteProduct } from '@/hooks/useProducts'
import { useCategories } from '@/hooks/useCategories'
import ProductForm from './ProductForm'
import ConfirmDialog from '@/components/common/ConfirmDialog'

export default function Productos() {
  const navigate = useNavigate()
  const [filters, setFilters]         = useState({ search: '', category_id: '', critical: false, page: 1 })
  const [showFilters, setShowFilters] = useState(false)
  const [formOpen, setFormOpen]       = useState(false)
  const [editing, setEditing]         = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const { data, isLoading } = useProducts(filters)
  const { data: categories = [] } = useCategories()
  const deleteMutation = useDeleteProduct()

  const products  = data?.data ?? []
  const paginator = data

  const openCreate = () => { setEditing(null); setFormOpen(true) }
  const openEdit   = (p) => { setEditing(p);   setFormOpen(true) }
  const closeForm  = () => { setFormOpen(false); setEditing(null) }

  const handleDelete = async () => {
    await deleteMutation.mutateAsync(deleteTarget.id)
    setDeleteTarget(null)
  }

  const setFilter = (key, val) => setFilters(f => ({ ...f, [key]: val, page: 1 }))

  return (
    <div className="space-y-4">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-gray-800">Productos</h2>
          <p className="text-xs text-gray-500 mt-0.5">
            {paginator?.total ?? 0} productos en total
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => navigate('/productos/importar')} className="btn-secondary flex items-center gap-2">
            <Upload size={15} /> Importar Excel
          </button>
          <button onClick={openCreate} className="btn-primary flex items-center gap-2">
            <Plus size={15} /> Nuevo Producto
          </button>
        </div>
      </div>

      {/* Barra búsqueda + filtros */}
      <div className="card p-4">
        <div className="flex gap-3">
          <div className="relative flex-1">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              className="input-field pl-9"
              placeholder="Buscar por nombre, SKU o código de barras..."
              value={filters.search}
              onChange={e => setFilter('search', e.target.value)}
            />
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`btn-secondary flex items-center gap-2 ${showFilters ? 'border-brand-400 text-brand-600' : ''}`}
          >
            <Filter size={14} />
            Filtros
          </button>
        </div>

        {showFilters && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-3 pt-3 border-t border-gray-100">
            <div>
              <label className="block text-xs text-gray-500 mb-1">Categoría</label>
              <select
                className="input-field"
                value={filters.category_id}
                onChange={e => setFilter('category_id', e.target.value)}
              >
                <option value="">Todas</option>
                {categories.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div className="flex items-end">
              <label className="flex items-center gap-2 cursor-pointer mb-1">
                <input
                  type="checkbox"
                  checked={filters.critical}
                  onChange={e => setFilter('critical', e.target.checked)}
                  className="w-4 h-4 rounded text-brand-600"
                />
                <span className="text-xs text-gray-600">Solo stock crítico</span>
              </label>
            </div>
            <div className="flex items-end">
              <button
                onClick={() => setFilters({ search: '', category_id: '', critical: false, page: 1 })}
                className="text-xs text-brand-600 hover:underline mb-1"
              >
                Limpiar filtros
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Tabla */}
      <div className="card overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <div className="w-8 h-8 border-2 border-brand-200 border-t-brand-600 rounded-full animate-spin" />
          </div>
        ) : products.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-gray-400">
            <Package size={40} className="mb-3 opacity-30" />
            <p className="text-sm">No hay productos</p>
            <p className="text-xs mt-1">Crea tu primer producto con el botón de arriba</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="text-left py-3 px-4 text-xs font-medium text-gray-500">Producto</th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-gray-500">SKU</th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-gray-500">Categoría</th>
                  <th className="text-right py-3 px-4 text-xs font-medium text-gray-500">Precio venta</th>
                  <th className="text-right py-3 px-4 text-xs font-medium text-gray-500">Stock</th>
                  <th className="text-center py-3 px-4 text-xs font-medium text-gray-500">Estado</th>
                  <th className="py-3 px-4" />
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {products.map((product) => (
                  <tr key={product.id} className="hover:bg-gray-50 transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-brand-50 flex items-center justify-center flex-shrink-0">
                          <Package size={14} className="text-brand-600" />
                        </div>
                        <div>
                          <p className="font-medium text-gray-700 leading-tight">{product.name}</p>
                          {product.barcode && (
                            <p className="text-xs text-gray-400">{product.barcode}</p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-gray-600">{product.sku}</td>
                    <td className="py-3 px-4 text-gray-600">{product.category?.name ?? '-'}</td>
                    <td className="py-3 px-4 text-right font-medium text-gray-700">
                      ${Number(product.sale_price).toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <span className={`font-semibold ${
                        product.is_critical
                          ? 'text-red-600'
                          : product.total_stock === 0
                          ? 'text-gray-400'
                          : 'text-gray-700'
                      }`}>
                        {product.total_stock} {product.unit}
                      </span>
                      {product.is_critical && (
                        <AlertTriangle size={12} className="inline ml-1 text-red-500" />
                      )}
                    </td>
                    <td className="py-3 px-4 text-center">
                      {product.is_active
                        ? <span className="badge-success">Activo</span>
                        : <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-600">Inactivo</span>
                      }
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => openEdit(product)}
                          className="p-1.5 text-gray-400 hover:text-brand-600 hover:bg-brand-50 rounded-lg transition-colors"
                          title="Editar"
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          onClick={() => setDeleteTarget(product)}
                          className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Eliminar"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Paginación */}
        {paginator && paginator.last_page > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
            <p className="text-xs text-gray-500">
              Mostrando {paginator.from}–{paginator.to} de {paginator.total}
            </p>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setFilter('page', filters.page - 1)}
                disabled={filters.page === 1}
                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 disabled:opacity-30"
              >
                <ChevronLeft size={16} />
              </button>
              {Array.from({ length: paginator.last_page }, (_, i) => i + 1)
                .filter(p => Math.abs(p - filters.page) <= 2)
                .map(p => (
                  <button
                    key={p}
                    onClick={() => setFilter('page', p)}
                    className={`w-7 h-7 rounded-lg text-xs font-medium transition-colors ${
                      p === filters.page
                        ? 'bg-brand-600 text-white'
                        : 'text-gray-500 hover:bg-gray-100'
                    }`}
                  >
                    {p}
                  </button>
                ))
              }
              <button
                onClick={() => setFilter('page', filters.page + 1)}
                disabled={filters.page === paginator.last_page}
                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 disabled:opacity-30"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modal formulario */}
      <ProductForm
        isOpen={formOpen}
        onClose={closeForm}
        product={editing}
      />

      {/* Diálogo confirmar eliminación */}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleteMutation.isPending}
        title="¿Eliminar producto?"
        message={`Se eliminará "${deleteTarget?.name}". Esta acción no se puede deshacer.`}
      />
    </div>
  )
}
