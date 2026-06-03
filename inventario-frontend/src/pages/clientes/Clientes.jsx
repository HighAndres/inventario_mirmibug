import { useState } from 'react'
import { Plus, Pencil, Trash2, UserCheck, Mail, Phone, MapPin, Search, CreditCard } from 'lucide-react'
import { useCustomers, useCreateCustomer, useUpdateCustomer, useDeleteCustomer } from '@/hooks/useCustomers'
import Modal from '@/components/common/Modal'
import ConfirmDialog from '@/components/common/ConfirmDialog'

const emptyForm = {
  name: '', rfc: '', contact_name: '', email: '',
  phone: '', address: '', city: '', country: 'México',
  credit_days: 0, credit_limit: 0, currency: 'MXN', notes: '', is_active: true,
}

/* ── Formulario ──────────────────────────────────────────────── */
function CustomerForm({ isOpen, onClose, customer }) {
  const isEditing = !!customer
  const [form, setForm]     = useState(emptyForm)
  const [errors, setErrors] = useState({})
  const createM = useCreateCustomer()
  const updateM = useUpdateCustomer()
  const saving  = createM.isPending || updateM.isPending

  useState(() => {
    setForm(customer ? { ...emptyForm, ...customer } : emptyForm)
    setErrors({})
  }, [customer, isOpen])

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      if (isEditing) await updateM.mutateAsync({ id: customer.id, ...form })
      else           await createM.mutateAsync(form)
      onClose()
    } catch (err) {
      setErrors(err.response?.data?.errors ?? { general: err.response?.data?.message })
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={isEditing ? 'Editar Cliente' : 'Nuevo Cliente'} size="lg">
      <form onSubmit={handleSubmit} className="space-y-4">
        {errors.general && (
          <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-700">{errors.general}</div>
        )}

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
            <input type="email" className="input-field" value={form.email} onChange={e => set('email', e.target.value)} placeholder="contacto@empresa.com" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Teléfono</label>
            <input className="input-field" value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="+52 55 0000 0000" />
          </div>
          <div className="col-span-2">
            <label className="block text-xs font-medium text-gray-600 mb-1">Dirección de entrega</label>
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

          {/* Crédito */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Días de crédito</label>
            <input type="number" min="0" className="input-field" value={form.credit_days} onChange={e => set('credit_days', Number(e.target.value))} />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Límite de crédito</label>
            <input type="number" min="0" step="0.01" className="input-field" value={form.credit_limit} onChange={e => set('credit_limit', Number(e.target.value))} placeholder="0.00" />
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
          <input type="checkbox" id="cactive" checked={form.is_active} onChange={e => set('is_active', e.target.checked)} className="w-4 h-4 rounded text-brand-600" />
          <label htmlFor="cactive" className="text-sm text-gray-600">Cliente activo</label>
        </div>

        <div className="flex justify-end gap-3 pt-2 border-t border-gray-100">
          <button type="button" onClick={onClose} className="btn-secondary">Cancelar</button>
          <button type="submit" disabled={saving} className="btn-primary disabled:opacity-60">
            {saving ? 'Guardando...' : isEditing ? 'Actualizar' : 'Crear Cliente'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

/* ── Página principal ────────────────────────────────────────── */
export default function Clientes() {
  const [search, setSearch]     = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing]   = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const { data: customers = [], isLoading } = useCustomers({ search: search || undefined })
  const deleteM = useDeleteCustomer()

  const fmtLimit = (n) => n > 0
    ? Number(n).toLocaleString('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 })
    : null

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-gray-800">Clientes</h2>
          <p className="text-xs text-gray-500 mt-0.5">{customers.length} cliente{customers.length !== 1 ? 's' : ''}</p>
        </div>
        <button onClick={() => { setEditing(null); setFormOpen(true) }} className="btn-primary flex items-center gap-2">
          <Plus size={15} /> Nuevo Cliente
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
          {customers.map((c) => (
            <div key={c.id} className={`card p-5 ${!c.is_active ? 'opacity-60' : ''}`}>
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center flex-shrink-0">
                    <UserCheck size={20} className="text-emerald-600" />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-800 leading-tight">{c.name}</p>
                    <p className="text-xs font-mono text-brand-600">{c.code}</p>
                  </div>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => { setEditing(c); setFormOpen(true) }} className="p-1.5 text-gray-400 hover:text-brand-600 hover:bg-brand-50 rounded-lg transition-colors"><Pencil size={13} /></button>
                  <button onClick={() => setDeleteTarget(c)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"><Trash2 size={13} /></button>
                </div>
              </div>

              <div className="space-y-1.5 text-xs text-gray-500">
                {c.contact_name && <div className="flex items-center gap-2"><span className="text-gray-400">👤</span>{c.contact_name}</div>}
                {c.email  && <div className="flex items-center gap-2"><Mail  size={12} className="text-gray-400 flex-shrink-0" />{c.email}</div>}
                {c.phone  && <div className="flex items-center gap-2"><Phone size={12} className="text-gray-400 flex-shrink-0" />{c.phone}</div>}
                {c.city   && <div className="flex items-center gap-2"><MapPin size={12} className="text-gray-400 flex-shrink-0" />{c.city}, {c.country}</div>}
              </div>

              <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between text-xs">
                <span className="text-gray-500">{c.sale_orders_count ?? 0} órdenes</span>
                <div className="flex items-center gap-3">
                  {c.credit_days > 0 && (
                    <span className="flex items-center gap-1 text-gray-500">
                      <CreditCard size={11} className="text-gray-400" />
                      {c.credit_days}d · {fmtLimit(c.credit_limit) ?? c.currency}
                    </span>
                  )}
                  {c.is_active
                    ? <span className="badge-success">Activo</span>
                    : <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-500">Inactivo</span>
                  }
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <CustomerForm isOpen={formOpen} onClose={() => { setFormOpen(false); setEditing(null) }} customer={editing} />
      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteM.mutateAsync(deleteTarget.id).then(() => setDeleteTarget(null))}
        loading={deleteM.isPending}
        title="¿Eliminar cliente?"
        message={`Se eliminará "${deleteTarget?.name}". Los datos históricos se conservan.`}
      />
    </div>
  )
}
