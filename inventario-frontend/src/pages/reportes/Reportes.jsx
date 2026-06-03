import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import {
  Download, BarChart3, Package, ArrowUpRight, ArrowDownRight,
  AlertTriangle, TrendingUp, FileSpreadsheet, RefreshCw
} from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Cell
} from 'recharts'
import api from '@/services/api'
import { exportToExcel } from '@/utils/exportExcel'

const TABS = [
  { id: 'valuation', label: 'Valorización',  icon: Package },
  { id: 'movements', label: 'Movimientos',   icon: ArrowUpRight },
  { id: 'rotation',  label: 'Rotación',      icon: TrendingUp },
]

const today    = new Date().toISOString().split('T')[0]
const monthAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]

// ── Valorización ──────────────────────────────────────────────
function ValuationReport() {
  const { data, isLoading, refetch, isFetching } = useQuery({
    queryKey: ['report-valuation'],
    queryFn: () => api.get('/v1/reports/valuation').then(r => r.data),
  })

  const items   = data?.items   ?? []
  const summary = data?.summary ?? {}

  const handleExport = () => {
    exportToExcel([{
      name: 'Valorización',
      colWidths: [10, 30, 20, 12, 12, 14, 14, 16, 16],
      rows: items.map(i => [
        i.sku, i.name, i.category, i.unit,
        i.stock, i.min_stock,
        i.cost_price, i.sale_price,
        i.cost_value, i.sale_value,
      ]),
      headers: [
        { label: 'SKU' }, { label: 'Producto' }, { label: 'Categoría' },
        { label: 'Unidad' }, { label: 'Stock' }, { label: 'Mín.' },
        { label: 'Costo Unit.' }, { label: 'Precio Venta' },
        { label: 'Valor Costo' }, { label: 'Valor Venta' },
      ],
      totals: [
        '', 'TOTALES', '', '', '', '',
        '', '',
        summary.total_cost,
        summary.total_sale,
      ],
    }], 'valorizacion_inventario')
  }

  return (
    <div className="space-y-4">
      {/* KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {[
          { label: 'Productos',      value: summary.total_products, icon: Package,       color: 'text-indigo-600 bg-indigo-50' },
          { label: 'Valor al Costo', value: `$${Number(summary.total_cost ?? 0).toLocaleString()}`, icon: BarChart3,    color: 'text-blue-600 bg-blue-50' },
          { label: 'Valor a Precio', value: `$${Number(summary.total_sale ?? 0).toLocaleString()}`, icon: TrendingUp,   color: 'text-green-600 bg-green-50' },
          { label: 'Stock Crítico',  value: summary.critical_count, icon: AlertTriangle, color: 'text-yellow-600 bg-yellow-50' },
          { label: 'Sin Stock',      value: summary.zero_stock,     icon: Package,       color: 'text-red-600 bg-red-50' },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="card p-4 flex items-center gap-3">
            <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${color}`}>
              <Icon size={18} />
            </div>
            <div>
              <p className="text-xs text-gray-500">{label}</p>
              <p className="text-base font-bold text-gray-800">{isLoading ? '–' : value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Acciones */}
      <div className="flex justify-end gap-2">
        <button onClick={() => refetch()} disabled={isFetching} className="btn-secondary flex items-center gap-2">
          <RefreshCw size={14} className={isFetching ? 'animate-spin' : ''} />
          Actualizar
        </button>
        <button onClick={handleExport} disabled={!items.length} className="btn-primary flex items-center gap-2">
          <FileSpreadsheet size={14} />
          Exportar Excel
        </button>
      </div>

      {/* Tabla */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left py-3 px-4 text-xs font-medium text-gray-500">Producto</th>
                <th className="text-left py-3 px-4 text-xs font-medium text-gray-500">Categoría</th>
                <th className="text-right py-3 px-4 text-xs font-medium text-gray-500">Stock</th>
                <th className="text-right py-3 px-4 text-xs font-medium text-gray-500">Costo Unit.</th>
                <th className="text-right py-3 px-4 text-xs font-medium text-gray-500">Valor Costo</th>
                <th className="text-right py-3 px-4 text-xs font-medium text-gray-500">Valor Venta</th>
                <th className="text-center py-3 px-4 text-xs font-medium text-gray-500">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {isLoading ? (
                <tr><td colSpan={7} className="text-center py-12 text-gray-400">Cargando...</td></tr>
              ) : items.length === 0 ? (
                <tr><td colSpan={7} className="text-center py-12 text-gray-400">Sin datos</td></tr>
              ) : items.map((item) => (
                <tr key={item.id} className={`hover:bg-gray-50 transition-colors ${item.is_critical ? 'bg-yellow-50/40' : ''}`}>
                  <td className="py-3 px-4">
                    <p className="font-medium text-gray-700">{item.name}</p>
                    <p className="text-xs text-gray-400 font-mono">{item.sku}</p>
                  </td>
                  <td className="py-3 px-4 text-xs text-gray-600">{item.category}</td>
                  <td className="py-3 px-4 text-right">
                    <span className={`font-semibold ${item.is_critical ? 'text-red-600' : item.stock === 0 ? 'text-gray-400' : 'text-gray-700'}`}>
                      {Number(item.stock).toLocaleString()} {item.unit}
                    </span>
                    {item.is_critical && <AlertTriangle size={11} className="inline ml-1 text-yellow-500" />}
                  </td>
                  <td className="py-3 px-4 text-right text-gray-600">${Number(item.cost_price).toLocaleString('es-MX', { minimumFractionDigits: 2 })}</td>
                  <td className="py-3 px-4 text-right font-medium text-gray-700">${Number(item.cost_value).toLocaleString('es-MX', { minimumFractionDigits: 2 })}</td>
                  <td className="py-3 px-4 text-right font-medium text-green-700">${Number(item.sale_value).toLocaleString('es-MX', { minimumFractionDigits: 2 })}</td>
                  <td className="py-3 px-4 text-center">
                    {item.stock === 0
                      ? <span className="badge-danger">Sin stock</span>
                      : item.is_critical
                      ? <span className="badge-warning">Crítico</span>
                      : <span className="badge-success">OK</span>
                    }
                  </td>
                </tr>
              ))}
            </tbody>
            {items.length > 0 && (
              <tfoot className="bg-gray-50 border-t-2 border-gray-200">
                <tr>
                  <td colSpan={4} className="py-3 px-4 text-xs font-semibold text-gray-600">TOTALES ({items.length} productos)</td>
                  <td className="py-3 px-4 text-right font-bold text-gray-800">${Number(summary.total_cost ?? 0).toLocaleString('es-MX', { minimumFractionDigits: 2 })}</td>
                  <td className="py-3 px-4 text-right font-bold text-green-700">${Number(summary.total_sale ?? 0).toLocaleString('es-MX', { minimumFractionDigits: 2 })}</td>
                  <td />
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>
    </div>
  )
}

// ── Movimientos ───────────────────────────────────────────────
function MovementsReport() {
  const [filters, setFilters] = useState({ from: monthAgo, to: today })
  const [applied, setApplied] = useState(filters)

  const { data, isLoading } = useQuery({
    queryKey: ['report-movements', applied],
    queryFn: () => api.get('/v1/reports/movements', { params: applied }).then(r => r.data),
  })

  const items   = data?.items   ?? []
  const summary = data?.summary ?? {}

  const handleExport = () => {
    exportToExcel([{
      name: 'Movimientos',
      colWidths: [18, 14, 14, 28, 10, 20, 20, 10, 12, 14, 12, 12, 20, 20],
      headers: [
        { label: 'Referencia' }, { label: 'Fecha' }, { label: 'Tipo' },
        { label: 'Producto' }, { label: 'SKU' }, { label: 'Categoría' },
        { label: 'Almacén' }, { label: 'Cantidad' }, { label: 'Costo Unit.' },
        { label: 'Total Costo' }, { label: 'Stock Antes' }, { label: 'Stock Después' },
        { label: 'Documento' }, { label: 'Notas' },
      ],
      rows: items.map(i => [
        i.reference, i.date, i.type, i.product, i.sku, i.category,
        i.warehouse, i.quantity, i.unit_cost, i.total_cost,
        i.stock_before, i.stock_after, i.document_ref, i.notes,
      ]),
    }], 'reporte_movimientos')
  }

  return (
    <div className="space-y-4">
      {/* Filtros de fecha */}
      <div className="card p-4 flex flex-wrap items-end gap-4">
        <div>
          <label className="block text-xs text-gray-500 mb-1">Desde</label>
          <input type="date" className="input-field w-40" value={filters.from} onChange={e => setFilters(f => ({ ...f, from: e.target.value }))} />
        </div>
        <div>
          <label className="block text-xs text-gray-500 mb-1">Hasta</label>
          <input type="date" className="input-field w-40" value={filters.to} onChange={e => setFilters(f => ({ ...f, to: e.target.value }))} />
        </div>
        <button onClick={() => setApplied(filters)} className="btn-primary">Aplicar</button>
        <div className="ml-auto">
          <button onClick={handleExport} disabled={!items.length} className="btn-secondary flex items-center gap-2">
            <FileSpreadsheet size={14} /> Exportar Excel
          </button>
        </div>
      </div>

      {/* Resumen */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {[
          { label: 'Total movimientos', value: summary.total },
          { label: 'Unidades entrada',  value: Number(summary.entradas ?? 0).toLocaleString() },
          { label: 'Unidades salida',   value: Number(summary.salidas  ?? 0).toLocaleString() },
          { label: 'Transferencias',    value: summary.transferencias },
          { label: 'Ajustes',           value: summary.ajustes },
        ].map(({ label, value }) => (
          <div key={label} className="card p-4 text-center">
            <p className="text-xl font-bold text-gray-800">{isLoading ? '–' : value}</p>
            <p className="text-xs text-gray-500 mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* Tabla */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left py-3 px-4 text-xs font-medium text-gray-500">Referencia</th>
                <th className="text-left py-3 px-4 text-xs font-medium text-gray-500">Fecha</th>
                <th className="text-left py-3 px-4 text-xs font-medium text-gray-500">Tipo</th>
                <th className="text-left py-3 px-4 text-xs font-medium text-gray-500">Producto</th>
                <th className="text-left py-3 px-4 text-xs font-medium text-gray-500">Almacén</th>
                <th className="text-right py-3 px-4 text-xs font-medium text-gray-500">Cantidad</th>
                <th className="text-right py-3 px-4 text-xs font-medium text-gray-500">Total Costo</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {isLoading ? (
                <tr><td colSpan={7} className="text-center py-12 text-gray-400">Cargando...</td></tr>
              ) : items.map((item, i) => (
                <tr key={i} className="hover:bg-gray-50">
                  <td className="py-2.5 px-4 font-mono text-xs text-brand-700">{item.reference}</td>
                  <td className="py-2.5 px-4 text-xs text-gray-500">{item.date}</td>
                  <td className="py-2.5 px-4">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                      item.type === 'entrada'  ? 'bg-green-100 text-green-700' :
                      item.type === 'salida'   ? 'bg-red-100 text-red-700' :
                      item.type === 'ajuste'   ? 'bg-yellow-100 text-yellow-700' :
                      'bg-blue-100 text-blue-700'
                    }`}>{item.type}</span>
                  </td>
                  <td className="py-2.5 px-4 text-gray-700">{item.product}</td>
                  <td className="py-2.5 px-4 text-xs text-gray-500">{item.warehouse}</td>
                  <td className="py-2.5 px-4 text-right font-medium text-gray-700">{Number(item.quantity).toLocaleString()}</td>
                  <td className="py-2.5 px-4 text-right text-gray-600">{item.total_cost > 0 ? `$${Number(item.total_cost).toLocaleString('es-MX', { minimumFractionDigits: 2 })}` : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

// ── Rotación ──────────────────────────────────────────────────
function RotationReport() {
  const [days, setDays] = useState(30)
  const from = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString().split('T')[0]

  const { data: items = [], isLoading } = useQuery({
    queryKey: ['report-rotation', days],
    queryFn: () => api.get('/v1/reports/rotation', { params: { from, to: today } }).then(r => r.data),
  })

  const handleExport = () => {
    exportToExcel([{
      name: 'Rotación',
      colWidths: [30, 12, 20, 15, 15, 18],
      headers: [
        { label: 'Producto' }, { label: 'SKU' }, { label: 'Categoría' },
        { label: 'Entradas' }, { label: 'Salidas' }, { label: 'Total Movimientos' },
      ],
      rows: items.map(i => [i.product, i.sku, i.category, i.total_entradas, i.total_salidas, i.total_movimientos]),
    }], 'rotacion_inventario')
  }

  const COLORS = ['#6366f1','#8b5cf6','#a78bfa','#c4b5fd','#ddd6fe','#ede9fe']

  return (
    <div className="space-y-4">
      <div className="card p-4 flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-500">Período:</span>
          {[7, 15, 30, 60, 90].map(d => (
            <button key={d} onClick={() => setDays(d)} className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${days === d ? 'bg-brand-600 text-white border-brand-600' : 'bg-white text-gray-600 border-gray-200 hover:border-brand-300'}`}>
              {d}d
            </button>
          ))}
        </div>
        <button onClick={handleExport} disabled={!items.length} className="btn-secondary flex items-center gap-2">
          <FileSpreadsheet size={14} /> Exportar Excel
        </button>
      </div>

      {/* Gráfica de barras */}
      {items.length > 0 && (
        <div className="card p-5">
          <h3 className="text-sm font-semibold text-gray-700 mb-4">Top 20 productos más movidos</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={items} layout="vertical" margin={{ left: 120, right: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="product" tick={{ fontSize: 11 }} width={120} axisLine={false} tickLine={false}
                tickFormatter={v => v.length > 18 ? v.substring(0, 18) + '…' : v}
              />
              <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e2e8f0' }} />
              <Bar dataKey="total_movimientos" name="Movimientos" radius={[0, 4, 4, 0]}>
                {items.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Tabla */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left py-3 px-4 text-xs font-medium text-gray-500">#</th>
                <th className="text-left py-3 px-4 text-xs font-medium text-gray-500">Producto</th>
                <th className="text-left py-3 px-4 text-xs font-medium text-gray-500">Categoría</th>
                <th className="text-right py-3 px-4 text-xs font-medium text-gray-500">Entradas</th>
                <th className="text-right py-3 px-4 text-xs font-medium text-gray-500">Salidas</th>
                <th className="text-right py-3 px-4 text-xs font-medium text-gray-500">Total movimientos</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {isLoading
                ? <tr><td colSpan={6} className="text-center py-12 text-gray-400">Cargando...</td></tr>
                : items.map((item, i) => (
                  <tr key={i} className="hover:bg-gray-50">
                    <td className="py-2.5 px-4 text-xs text-gray-400 font-medium">{i + 1}</td>
                    <td className="py-2.5 px-4">
                      <p className="font-medium text-gray-700">{item.product}</p>
                      <p className="text-xs text-gray-400 font-mono">{item.sku}</p>
                    </td>
                    <td className="py-2.5 px-4 text-xs text-gray-500">{item.category}</td>
                    <td className="py-2.5 px-4 text-right text-green-600 font-medium">{Number(item.total_entradas).toLocaleString()}</td>
                    <td className="py-2.5 px-4 text-right text-red-500 font-medium">{Number(item.total_salidas).toLocaleString()}</td>
                    <td className="py-2.5 px-4 text-right font-bold text-brand-600">{Number(item.total_movimientos).toLocaleString()}</td>
                  </tr>
                ))
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

// ── Página principal ──────────────────────────────────────────
export default function Reportes() {
  const [tab, setTab] = useState('valuation')

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-gray-800">Reportes</h2>
          <p className="text-xs text-gray-500 mt-0.5">Análisis y exportación de datos</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 p-1 rounded-xl w-fit">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              tab === id ? 'bg-white text-brand-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <Icon size={15} />
            {label}
          </button>
        ))}
      </div>

      {tab === 'valuation' && <ValuationReport />}
      {tab === 'movements' && <MovementsReport />}
      {tab === 'rotation'  && <RotationReport />}
    </div>
  )
}
