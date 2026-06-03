import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Plus, FileText, Truck, Trash2, Search,
  ChevronDown, Package, RefreshCcw
} from 'lucide-react'
import { useSaleOrders, useDispatchSaleOrder, useDeleteSaleOrder } from '@/hooks/useSaleOrders'
import { useCustomers } from '@/hooks/useCustomers'
import { saleOrdersService } from '@/services/saleOrders'
import ConfirmDialog from '@/components/common/ConfirmDialog'

/* ── helpers ─────────────────────────────────────────────────── */
const STATUS_LABELS = {
  borrador:   { label: 'Borrador',   cls: 'bg-gray-100 text-gray-600' },
  confirmada: { label: 'Confirmada', cls: 'bg-yellow-100 text-yellow-700' },
  despachada: { label: 'Despachada', cls: 'bg-green-100 text-green-700' },
  cancelada:  { label: 'Cancelada',  cls: 'bg-red-100 text-red-600' },
}

function StatusBadge({ status }) {
  const s = STATUS_LABELS[status] ?? { label: status, cls: 'bg-gray-100 text-gray-600' }
  return <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${s.cls}`}>{s.label}</span>
}

function fmt(n) {
  return Number(n ?? 0).toLocaleString('es-MX', { style: 'currency', currency: 'MXN' })
}

function fmtDate(d) {
  if (!d) return '—'
  return new Date(d).toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' })
}

/* ── Main ─────────────────────────────────────────────────────── */
export default function OrdenesSalida() {
  const navigate = useNavigate()

  const [search,         setSearch]         = useState('')
  const [filterStatus,   setFilterStatus]   = useState('')
  const [filterCustomer, setFilterCustomer] = useState('')
  const [page,           setPage]           = useState(1)
  const [dispatchTarget, setDispatchTarget] = useState(null)
  const [deleteTarget,   setDeleteTarget]   = useState(null)
  const [dispatchError,  setDispatchError]  = useState(null)

  const params = {
    search:      search         || undefined,
    status:      filterStatus   || undefined,
    customer_id: filterCustomer || undefined,
    page,
  }

  const { data: result = {}, isLoading } = useSaleOrders(params)
  const { data: customers = [] }         = useCustomers()
  const dispatchM = useDispatchSaleOrder()
  const deleteM   = useDeleteSaleOrder()

  const orders = result.data ?? result ?? []
  const meta   = result.meta ?? null

  const canDispatch = (o) => o.status === 'confirmada'
  const canEdit     = (o) => o.status === 'borrador'
  const canDelete   = (o) => ['borrador', 'cancelada'].includes(o.status)
  const canConfirm  = (o) => o.status === 'borrador'

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-gray-800">Órdenes de Salida</h2>
          <p className="text-xs text-gray-500 mt-0.5">
            {meta ? `${meta.total} orden${meta.total !== 1 ? 'es' : ''}` : `${orders.length} orden${orders.length !== 1 ? 'es' : ''}`}
          </p>
        </div>
        <button onClick={() => navigate('/ordenes-salida/nueva')} className="btn-primary flex items-center gap-2">
          <Plus size={15} /> Nueva Orden
        </button>
      </div>

      {/* Filters */}
      <div className="card p-4">
        <div className="flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-48">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              className="input-field pl-9"
              placeholder="Buscar por folio o cliente..."
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(1) }}
            />
          </div>

          <div className="relative">
            <select
              className="input-field pr-8 appearance-none min-w-36"
              value={filterStatus}
              onChange={e => { setFilterStatus(e.target.value); setPage(1) }}
            >
              <option value="">Todos los estados</option>
              {Object.entries(STATUS_LABELS).map(([k, v]) => (
                <option key={k} value={k}>{v.label}</option>
              ))}
            </select>
            <ChevronDown size={13} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
          </div>

          <div className="relative">
            <select
              className="input-field pr-8 appearance-none min-w-44"
              value={filterCustomer}
              onChange={e => { setFilterCustomer(e.target.value); setPage(1) }}
            >
              <option value="">Todos los clientes</option>
              {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <ChevronDown size={13} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Table */}
      {isLoading ? (
        <div className="flex items-center justify-center py-16">
          <div className="w-8 h-8 border-2 border-brand-200 border-t-brand-600 rounded-full animate-spin" />
        </div>
      ) : orders.length === 0 ? (
        <div className="card p-12 flex flex-col items-center gap-3 text-center">
          <Package size={36} className="text-gray-300" />
          <p className="text-gray-400 text-sm">No hay órdenes de salida</p>
          <button onClick={() => navigate('/ordenes-salida/nueva')} className="btn-primary text-sm">
            Crear primera orden
          </button>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Folio</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Cliente</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Fecha</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Entrega</th>
                  <th className="text-right px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
                  <th className="text-center px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Estado</th>
                  <th className="text-right px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {orders.map(o => (
                  <tr key={o.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3">
                      <span className="font-mono text-emerald-600 font-medium">{o.folio}</span>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-800">{o.customer?.name ?? '—'}</p>
                      {o.customer?.code && <p className="text-xs text-gray-400">{o.customer.code}</p>}
                    </td>
                    <td className="px-4 py-3 text-gray-500">{fmtDate(o.order_date)}</td>
                    <td className="px-4 py-3 text-gray-500">{fmtDate(o.delivery_date)}</td>
                    <td className="px-4 py-3 text-right font-medium text-gray-800">{fmt(o.total)}</td>
                    <td className="px-4 py-3 text-center"><StatusBadge status={o.status} /></td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        {/* PDF */}
                        <button
                          onClick={() => window.open(saleOrdersService.getPdfUrl(o.id), '_blank')}
                          title="Ver remisión PDF"
                          className="p-1.5 text-gray-400 hover:text-brand-600 hover:bg-brand-50 rounded-lg transition-colors"
                        >
                          <FileText size={13} />
                        </button>

                        {/* Confirmar */}
                        {canConfirm(o) && (
                          <button
                            onClick={() => saleOrdersService.updateStatus(o.id, 'confirmada').then(() => window.location.reload())}
                            title="Confirmar orden"
                            className="p-1.5 text-gray-400 hover:text-yellow-600 hover:bg-yellow-50 rounded-lg transition-colors"
                          >
                            <RefreshCcw size={13} />
                          </button>
                        )}

                        {/* Despachar */}
                        {canDispatch(o) && (
                          <button
                            onClick={() => { setDispatchError(null); setDispatchTarget(o) }}
                            title="Despachar — genera salida de inventario"
                            className="p-1.5 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                          >
                            <Truck size={13} />
                          </button>
                        )}

                        {/* Eliminar */}
                        {canDelete(o) && (
                          <button
                            onClick={() => setDeleteTarget(o)}
                            title="Eliminar"
                            className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          >
                            <Trash2 size={13} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {meta && meta.last_page > 1 && (
            <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
              <p className="text-xs text-gray-500">Mostrando {meta.from}–{meta.to} de {meta.total}</p>
              <div className="flex gap-1">
                {Array.from({ length: meta.last_page }, (_, i) => i + 1).map(p => (
                  <button
                    key={p}
                    onClick={() => setPage(p)}
                    className={`px-3 py-1 text-xs rounded-lg font-medium transition-colors ${
                      p === page ? 'bg-brand-600 text-white' : 'text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Confirm Dispatch */}
      <ConfirmDialog
        isOpen={!!dispatchTarget}
        onClose={() => { setDispatchTarget(null); setDispatchError(null) }}
        onConfirm={() =>
          dispatchM.mutateAsync(dispatchTarget.id)
            .then(() => setDispatchTarget(null))
            .catch(err => {
              const msg = err.response?.data?.errors?.join('\n') ?? err.response?.data?.message ?? 'Error al despachar'
              setDispatchError(msg)
            })
        }
        loading={dispatchM.isPending}
        title="¿Despachar orden?"
        message={
          dispatchError
            ? dispatchError
            : `La orden ${dispatchTarget?.folio} se marcará como despachada y se descontará del inventario automáticamente.`
        }
        confirmLabel="Despachar"
        confirmClass="bg-green-600 hover:bg-green-700 text-white font-medium px-4 py-2 rounded-lg text-sm transition-colors"
      />

      {/* Confirm Delete */}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteM.mutateAsync(deleteTarget.id).then(() => setDeleteTarget(null))}
        loading={deleteM.isPending}
        title="¿Eliminar orden?"
        message={`Se eliminará la orden ${deleteTarget?.folio}.`}
      />
    </div>
  )
}
