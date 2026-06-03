import { useState } from 'react'
import {
  ArrowUpRight, ArrowDownRight, ArrowLeftRight,
  SlidersHorizontal, RotateCcw, Filter,
  ChevronLeft, ChevronRight, ArrowLeftRight as MoveIcon
} from 'lucide-react'
import { useMovements } from '@/hooks/useMovements'
import { useProducts }  from '@/hooks/useProducts'
import { useWarehouses } from '@/hooks/useWarehouses'
import MovementBadge from '@/components/common/MovementBadge'
import MovementForm from './MovementForm'

const TYPE_ICONS = {
  entrada:       { icon: ArrowUpRight,      color: 'text-green-600 bg-green-50' },
  salida:        { icon: ArrowDownRight,    color: 'text-red-600 bg-red-50' },
  transferencia: { icon: ArrowLeftRight,    color: 'text-blue-600 bg-blue-50' },
  ajuste:        { icon: SlidersHorizontal, color: 'text-yellow-600 bg-yellow-50' },
  devolucion:    { icon: RotateCcw,         color: 'text-purple-600 bg-purple-50' },
}

export default function Movimientos() {
  const [filters, setFilters]       = useState({ page: 1 })
  const [showFilters, setShowFilters] = useState(false)
  const [formOpen, setFormOpen]     = useState(false)
  const [defaultType, setDefaultType] = useState('entrada')

  const { data, isLoading }         = useMovements(filters)
  const { data: productsData }      = useProducts({ per_page: 200 })
  const { data: warehouses = [] }   = useWarehouses()

  const movements = data?.data ?? []
  const paginator = data
  const products  = productsData?.data ?? []

  const setFilter = (key, val) => setFilters(f => ({ ...f, [key]: val, page: 1 }))

  const openForm = (type = 'entrada') => {
    setDefaultType(type)
    setFormOpen(true)
  }

  const formatDate = (str) => {
    const d = new Date(str)
    return d.toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' })
      + ' ' + d.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })
  }

  return (
    <div className="space-y-4">

      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-base font-semibold text-gray-800">Movimientos</h2>
          <p className="text-xs text-gray-500 mt-0.5">
            {paginator?.total ?? 0} movimientos registrados
          </p>
        </div>

        {/* Botones de acción rápida */}
        <div className="flex gap-2 flex-wrap">
          <button
            onClick={() => openForm('entrada')}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-green-600 hover:bg-green-700 text-white transition-colors"
          >
            <ArrowUpRight size={14} /> Entrada
          </button>
          <button
            onClick={() => openForm('salida')}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-red-600 hover:bg-red-700 text-white transition-colors"
          >
            <ArrowDownRight size={14} /> Salida
          </button>
          <button
            onClick={() => openForm('transferencia')}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-blue-600 hover:bg-blue-700 text-white transition-colors"
          >
            <ArrowLeftRight size={14} /> Transferencia
          </button>
          <button
            onClick={() => openForm('ajuste')}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-yellow-500 hover:bg-yellow-600 text-white transition-colors"
          >
            <SlidersHorizontal size={14} /> Ajuste
          </button>
        </div>
      </div>

      {/* Filtros */}
      <div className="card p-4">
        <div className="flex gap-3 items-center">
          <div className="flex gap-2 flex-wrap">
            {['', 'entrada', 'salida', 'transferencia', 'ajuste', 'devolucion'].map((t) => (
              <button
                key={t}
                onClick={() => setFilter('type', t || undefined)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                  (filters.type ?? '') === t
                    ? 'bg-brand-600 text-white border-brand-600'
                    : 'bg-white text-gray-600 border-gray-200 hover:border-brand-300'
                }`}
              >
                {t === '' ? 'Todos' : t.charAt(0).toUpperCase() + t.slice(1)}
              </button>
            ))}
          </div>
          <div className="ml-auto">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`btn-secondary flex items-center gap-2 ${showFilters ? 'border-brand-400 text-brand-600' : ''}`}
            >
              <Filter size={14} /> Más filtros
            </button>
          </div>
        </div>

        {showFilters && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-3 pt-3 border-t border-gray-100">
            <div>
              <label className="block text-xs text-gray-500 mb-1">Producto</label>
              <select
                className="input-field"
                value={filters.product_id ?? ''}
                onChange={e => setFilter('product_id', e.target.value || undefined)}
              >
                <option value="">Todos</option>
                {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">Almacén</label>
              <select
                className="input-field"
                value={filters.warehouse_id ?? ''}
                onChange={e => setFilter('warehouse_id', e.target.value || undefined)}
              >
                <option value="">Todos</option>
                {warehouses.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">Desde</label>
              <input
                type="date"
                className="input-field"
                value={filters.from ?? ''}
                onChange={e => setFilter('from', e.target.value || undefined)}
              />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">Hasta</label>
              <input
                type="date"
                className="input-field"
                value={filters.to ?? ''}
                onChange={e => setFilter('to', e.target.value || undefined)}
              />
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
        ) : movements.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-gray-400">
            <MoveIcon size={40} className="mb-3 opacity-30" />
            <p className="text-sm">No hay movimientos</p>
            <p className="text-xs mt-1">Registra tu primera entrada o salida</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="text-left py-3 px-4 text-xs font-medium text-gray-500">Referencia</th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-gray-500">Tipo</th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-gray-500">Producto</th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-gray-500">Almacén</th>
                  <th className="text-right py-3 px-4 text-xs font-medium text-gray-500">Cantidad</th>
                  <th className="text-right py-3 px-4 text-xs font-medium text-gray-500">Stock antes → después</th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-gray-500">Documento</th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-gray-500">Fecha</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {movements.map((mv) => {
                  const typeConf = TYPE_ICONS[mv.type] ?? TYPE_ICONS.entrada
                  const Icon = typeConf.icon
                  return (
                    <tr key={mv.id} className="hover:bg-gray-50 transition-colors">
                      <td className="py-3 px-4 font-mono text-xs text-brand-700 font-medium">
                        {mv.reference}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <div className={`w-6 h-6 rounded-md flex items-center justify-center ${typeConf.color}`}>
                            <Icon size={12} />
                          </div>
                          <MovementBadge type={mv.type} />
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <p className="font-medium text-gray-700 leading-tight">{mv.product?.name ?? '-'}</p>
                        <p className="text-xs text-gray-400">{mv.product?.sku}</p>
                      </td>
                      <td className="py-3 px-4 text-gray-600 text-xs">
                        <p>{mv.warehouse?.name ?? '-'}</p>
                        {mv.type === 'transferencia' && mv.destination_warehouse && (
                          <p className="text-blue-500">→ {mv.destination_warehouse.name}</p>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <span className={`font-semibold ${
                          mv.type === 'entrada' || mv.type === 'devolucion'
                            ? 'text-green-600'
                            : mv.type === 'salida'
                            ? 'text-red-600'
                            : 'text-gray-700'
                        }`}>
                          {mv.type === 'entrada' || mv.type === 'devolucion' ? '+' : mv.type === 'salida' ? '-' : ''}
                          {Number(mv.quantity).toLocaleString()}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right text-xs text-gray-500">
                        {Number(mv.quantity_before).toLocaleString()}
                        <span className="mx-1 text-gray-300">→</span>
                        {Number(mv.quantity_after).toLocaleString()}
                      </td>
                      <td className="py-3 px-4 text-xs text-gray-500">
                        {mv.document_ref ?? <span className="text-gray-300">—</span>}
                      </td>
                      <td className="py-3 px-4 text-xs text-gray-500 whitespace-nowrap">
                        {formatDate(mv.created_at)}
                      </td>
                    </tr>
                  )
                })}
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

      <MovementForm
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        defaultType={defaultType}
      />
    </div>
  )
}
