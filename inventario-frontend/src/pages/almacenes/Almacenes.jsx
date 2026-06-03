import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Pencil, Trash2, Warehouse, MapPin, User, Package } from 'lucide-react'
import api from '@/services/api'
import Modal from '@/components/common/Modal'
import ConfirmDialog from '@/components/common/ConfirmDialog'
import { useAuthStore } from '@/store/authStore'

const emptyForm = { name: '', code: '', address: '', responsible: '', is_active: true }

function WarehouseForm({ isOpen, onClose, warehouse }) {
  const isEditing = !!warehouse
  const qc = useQueryClient()
  const [form, setForm] = useState(emptyForm)
  const [errors, setErrors] = useState({})

  useState(() => {
    if (warehouse) setForm({ name: warehouse.name, code: warehouse.code, address: warehouse.address ?? '', responsible: warehouse.responsible ?? '', is_active: warehouse.is_active })
    else setForm(emptyForm)
    setErrors({})
  }, [warehouse, isOpen])

  const mutation = useMutation({
    mutationFn: (data) => isEditing
      ? api.put(`/v1/warehouses/${warehouse.id}`, data)
      : api.post('/v1/warehouses', data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['warehouses'] }); onClose() },
    onError: (err) => setErrors(err.response?.data?.errors ?? { general: err.response?.data?.message }),
  })

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={isEditing ? 'Editar Almacén' : 'Nuevo Almacén'} size="md">
      <form onSubmit={e => { e.preventDefault(); mutation.mutate(form) }} className="space-y-4">
        {errors.general && <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-700">{errors.general}</div>}

        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2 sm:col-span-1">
            <label className="block text-xs font-medium text-gray-600 mb-1">Nombre <span className="text-red-500">*</span></label>
            <input className={`input-field ${errors.name ? 'border-red-400' : ''}`} value={form.name} onChange={e => set('name', e.target.value)} placeholder="ej: Almacén Principal" required />
            {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name[0]}</p>}
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Código <span className="text-red-500">*</span></label>
            <input className={`input-field ${errors.code ? 'border-red-400' : ''}`} value={form.code} onChange={e => set('code', e.target.value.toUpperCase())} placeholder="ej: ALM-001" required disabled={isEditing} />
            {errors.code && <p className="text-xs text-red-500 mt-1">{errors.code[0]}</p>}
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Dirección</label>
          <input className="input-field" value={form.address} onChange={e => set('address', e.target.value)} placeholder="Dirección física del almacén" />
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Responsable</label>
          <input className="input-field" value={form.responsible} onChange={e => set('responsible', e.target.value)} placeholder="Nombre del encargado" />
        </div>

        <div className="flex items-center gap-2">
          <input type="checkbox" id="wactive" checked={form.is_active} onChange={e => set('is_active', e.target.checked)} className="w-4 h-4 rounded text-brand-600" />
          <label htmlFor="wactive" className="text-sm text-gray-600">Almacén activo</label>
        </div>

        <div className="flex justify-end gap-3 pt-2 border-t border-gray-100">
          <button type="button" onClick={onClose} className="btn-secondary">Cancelar</button>
          <button type="submit" disabled={mutation.isPending} className="btn-primary disabled:opacity-60">
            {mutation.isPending ? 'Guardando...' : isEditing ? 'Actualizar' : 'Crear Almacén'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

export default function Almacenes() {
  const { can } = useAuthStore()
  const qc = useQueryClient()
  const [formOpen, setFormOpen]   = useState(false)
  const [editing, setEditing]     = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const { data: warehouses = [], isLoading } = useQuery({
    queryKey: ['warehouses'],
    queryFn: () => api.get('/v1/warehouses').then(r => r.data),
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/v1/warehouses/${id}`),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['warehouses'] }); setDeleteTarget(null) },
    onError: (err) => alert(err.response?.data?.message ?? 'No se puede eliminar'),
  })

  return (
    <div className="space-y-4">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-gray-800">Almacenes</h2>
          <p className="text-xs text-gray-500 mt-0.5">{warehouses.length} almacén{warehouses.length !== 1 ? 'es' : ''} registrado{warehouses.length !== 1 ? 's' : ''}</p>
        </div>
        {can('manage_warehouses') && (
          <button onClick={() => { setEditing(null); setFormOpen(true) }} className="btn-primary flex items-center gap-2">
            <Plus size={15} /> Nuevo Almacén
          </button>
        )}
      </div>

      {/* Tarjetas */}
      {isLoading ? (
        <div className="flex items-center justify-center py-16">
          <div className="w-8 h-8 border-2 border-brand-200 border-t-brand-600 rounded-full animate-spin" />
        </div>
      ) : warehouses.length === 0 ? (
        <div className="card flex flex-col items-center justify-center py-16 text-gray-400">
          <Warehouse size={40} className="mb-3 opacity-30" />
          <p className="text-sm">No hay almacenes registrados</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {warehouses.map((w) => (
            <div key={w.id} className={`card p-5 ${!w.is_active ? 'opacity-60' : ''}`}>
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-brand-50 flex items-center justify-center">
                    <Warehouse size={20} className="text-brand-600" />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-800">{w.name}</p>
                    <p className="text-xs font-mono text-brand-600">{w.code}</p>
                  </div>
                </div>
                {can('manage_warehouses') && (
                  <div className="flex gap-1">
                    <button onClick={() => { setEditing(w); setFormOpen(true) }} className="p-1.5 text-gray-400 hover:text-brand-600 hover:bg-brand-50 rounded-lg transition-colors">
                      <Pencil size={14} />
                    </button>
                    <button onClick={() => setDeleteTarget(w)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                      <Trash2 size={14} />
                    </button>
                  </div>
                )}
              </div>

              <div className="space-y-2 text-xs text-gray-500">
                {w.address && (
                  <div className="flex items-start gap-2">
                    <MapPin size={13} className="mt-0.5 flex-shrink-0 text-gray-400" />
                    <span>{w.address}</span>
                  </div>
                )}
                {w.responsible && (
                  <div className="flex items-center gap-2">
                    <User size={13} className="flex-shrink-0 text-gray-400" />
                    <span>{w.responsible}</span>
                  </div>
                )}
              </div>

              <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs text-gray-500">
                  <Package size={13} />
                  <span>Ver stock</span>
                </div>
                {w.is_active
                  ? <span className="badge-success">Activo</span>
                  : <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-500">Inactivo</span>
                }
              </div>
            </div>
          ))}
        </div>
      )}

      <WarehouseForm isOpen={formOpen} onClose={() => { setFormOpen(false); setEditing(null) }} warehouse={editing} />
      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteMutation.mutate(deleteTarget.id)}
        loading={deleteMutation.isPending}
        title="¿Eliminar almacén?"
        message={`Se eliminará "${deleteTarget?.name}". Solo es posible si no tiene stock activo.`}
      />
    </div>
  )
}
