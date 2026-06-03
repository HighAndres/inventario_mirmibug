import { useState } from 'react'
import { Plus, Pencil, Trash2, Building2, Mail, Phone, MapPin, Search } from 'lucide-react'
import { useSuppliers, useCreateSupplier, useUpdateSupplier, useDeleteSupplier } from '@/hooks/useSuppliers'
import Modal from '@/components/common/Modal'
import ConfirmDialog from '@/components/common/ConfirmDialog'

const emptyForm = {
  name: '', rfc: '', contact_name: '', email: '',
  phone: '', address: '', city: '', country: 'México',
  payment_days: 30, currency: 'MXN', notes: '', is_active: true,
}

function SupplierForm({ isOpen, onClose, supplier }) {
  const isEditing = !!supplier
  const [form, setForm] = useState(emptyForm)
  const [errors, setErrors] = useState({})
  const createM = useCreateSupplier()
  const updateM = useUpdateSupplier()
  const saving  = createM.isPending || updateM.isPending

  useState(() => {
    setForm(supplier ? { ...emptyForm, ...supplier } : emptyForm)
    setErrors({})
  }, [supplier, isOpen])

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      if (isEditing) await updateM.mutateAsync({ id: supplier.id, ...form })
      else           await createM.mutateAsync(form)
      onClose()
    } catch (err) {
      setErrors(err.response?.data?.errors ?? { general: err.response?.data?.message })
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={isEditing ? 'Editar Proveedor' : 'Nuevo Proveedor'} size="lg">
      <form onSubmit={handleSubmit} className="space-y-4">
        {errors.general && <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-700">{errors.general}</div>}

        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2">
            <label className="block text-xs font-medium text-gray-600 mb-1">Nombre <span className="text-red-500">*</span></label>
            <input className="input-field" value={form.name} onChange={e => set('name', e.target.value)} placeholder="Razón social o nombre comercial" required />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">RFC / NIT / RUC</label>
            <input className="input-field" value={form.rfc} onChange={e => set('rfc', e.target.value.toUpperCase())} placeholder="Identificación fiscal" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Persona de contacto</label>
            <input className="input-field" value={form.contact_name} onChange={e => set('contact_name', e.target.value)} placeholder="Nombre del contacto" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Email</label>
            <input type="email" className="input-field" value={form.email} onChange={e => set('email', e.target.value)} placeholder="ventas@proveedor.com" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Teléfono</label>
            <input className="input-field" value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="+52 55 0000 0000" />
          </div>
          <div className="col-span-2">
            <label className="block text-xs font-medium text-gray-600 mb-1">Dirección</label>
            <input className="input-field" value={form.address} onChange={e => set('address', e.target.value)} placeholder="Calle, colonia, número" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Ciudad</label>
            <input className="input-field" value={form.city} onChange={e => set('city', e.target.value)} />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">País</label>
            <input className="input-field" value={form.country} onChange={e => set('country', e.target.value)} />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Días de crédito</label>
            <input type="number" min="0" className="input-field" value={form.payment_days} onChange={e => set('payment_days', Number(e.target.value))} />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Moneda</label>
            <select className="input-field" value={form.currency} onChange={e => set('currency', e.target.value)}>
              {['MXN','USD','EUR','COP','PEN','ARS','CLP'].map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div className="col-span-2">
            <label className="block text-xs font-medium text-gray-600 mb-1">Notas</label>
            <textarea className="input-field resize-none" rows={2} value={form.notes} onChange={e => set('notes', e.target.value)} placeholder="Condiciones especiales, observaciones..." />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <input type="checkbox" id="sactive" checked={form.is_active} onChange={e => set('is_active', e.target.checked)} className="w-4 h-4 rounded text-brand-600" />
          <label htmlFor="sactive" className="text-sm text-gray-600">Proveedor activo</label>
        </div>

        <div className="flex justify-end gap-3 pt-2 border-t border-gray-100">
          <button type="button" onClick={onClose} className="btn-secondary">Cancelar</button>
          <button type="submit" disabled={saving} className="btn-primary disabled:opacity-60">
            {saving ? 'Guardando...' : isEditing ? 'Actualizar' : 'Crear Proveedor'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

export default function Proveedores() {
  const [search, setSearch]     = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing]   = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const { data: suppliers = [], isLoading } = useSuppliers({ search: search || undefined })
  const deleteM = useDeleteSupplier()

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-gray-800">Proveedores</h2>
          <p className="text-xs text-gray-500 mt-0.5">{suppliers.length} proveedor{suppliers.length !== 1 ? 'es' : ''}</p>
        </div>
        <button onClick={() => { setEditing(null); setFormOpen(true) }} className="btn-primary flex items-center gap-2">
          <Plus size={15} /> Nuevo Proveedor
        </button>
      </div>

      <div className="card p-4">
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input className="input-field pl-9" placeholder="Buscar por nombre, código o email..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-16">
          <div className="w-8 h-8 border-2 border-brand-200 border-t-brand-600 rounded-full animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {suppliers.map((s) => (
            <div key={s.id} className={`card p-5 ${!s.is_active ? 'opacity-60' : ''}`}>
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center flex-shrink-0">
                    <Building2 size={20} className="text-blue-600" />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-800 leading-tight">{s.name}</p>
                    <p className="text-xs font-mono text-brand-600">{s.code}</p>
                  </div>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => { setEditing(s); setFormOpen(true) }} className="p-1.5 text-gray-400 hover:text-brand-600 hover:bg-brand-50 rounded-lg transition-colors"><Pencil size={13} /></button>
                  <button onClick={() => setDeleteTarget(s)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"><Trash2 size={13} /></button>
                </div>
              </div>

              <div className="space-y-1.5 text-xs text-gray-500">
                {s.contact_name && <div className="flex items-center gap-2"><span className="text-gray-400">👤</span>{s.contact_name}</div>}
                {s.email  && <div className="flex items-center gap-2"><Mail size={12} className="text-gray-400 flex-shrink-0" />{s.email}</div>}
                {s.phone  && <div className="flex items-center gap-2"><Phone size={12} className="text-gray-400 flex-shrink-0" />{s.phone}</div>}
                {s.city   && <div className="flex items-center gap-2"><MapPin size={12} className="text-gray-400 flex-shrink-0" />{s.city}, {s.country}</div>}
              </div>

              <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between text-xs">
                <span className="text-gray-500">{s.purchase_orders_count ?? 0} órdenes</span>
                <div className="flex items-center gap-3">
                  <span className="text-gray-500">{s.payment_days}d crédito · {s.currency}</span>
                  {s.is_active
                    ? <span className="badge-success">Activo</span>
                    : <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-500">Inactivo</span>
                  }
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <SupplierForm isOpen={formOpen} onClose={() => { setFormOpen(false); setEditing(null) }} supplier={editing} />
      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteM.mutateAsync(deleteTarget.id).then(() => setDeleteTarget(null))}
        loading={deleteM.isPending}
        title="¿Eliminar proveedor?"
        message={`Se eliminará "${deleteTarget?.name}".`}
      />
    </div>
  )
}
