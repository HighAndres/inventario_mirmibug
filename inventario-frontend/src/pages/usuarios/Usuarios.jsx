import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Pencil, Trash2, Users, ShieldCheck, Shield, Package, Eye } from 'lucide-react'
import api from '@/services/api'
import Modal from '@/components/common/Modal'
import ConfirmDialog from '@/components/common/ConfirmDialog'
import { useAuthStore } from '@/store/authStore'

const ROLES = [
  { value: 'superadmin',  label: 'Super Admin',   icon: ShieldCheck, color: 'bg-indigo-100 text-indigo-700', desc: 'Acceso total + gestión de usuarios' },
  { value: 'admin',       label: 'Administrador', icon: Shield,      color: 'bg-blue-100 text-blue-700',    desc: 'Acceso total sin gestión de usuarios' },
  { value: 'almacenista', label: 'Almacenista',   icon: Package,     color: 'bg-green-100 text-green-700',  desc: 'Registra movimientos y consulta productos' },
  { value: 'consulta',    label: 'Solo Consulta', icon: Eye,         color: 'bg-gray-100 text-gray-600',    desc: 'Solo lectura, sin modificaciones' },
]

const emptyForm = { name: '', email: '', role: 'almacenista', password: '', password_confirmation: '', is_active: true }

function UserForm({ isOpen, onClose, user }) {
  const isEditing = !!user
  const qc = useQueryClient()
  const [form, setForm] = useState(emptyForm)
  const [errors, setErrors] = useState({})

  useState(() => {
    if (user) setForm({ ...emptyForm, name: user.name, email: user.email, role: user.role, is_active: user.is_active, password: '', password_confirmation: '' })
    else setForm(emptyForm)
    setErrors({})
  }, [user, isOpen])

  const mutation = useMutation({
    mutationFn: (data) => isEditing
      ? api.put(`/v1/users/${user.id}`, data)
      : api.post('/v1/users', data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['users'] }); onClose() },
    onError: (err) => setErrors(err.response?.data?.errors ?? { general: err.response?.data?.message }),
  })

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSubmit = (e) => {
    e.preventDefault()
    const payload = { name: form.name, role: form.role, is_active: form.is_active }
    if (!isEditing) { payload.email = form.email; payload.password = form.password; payload.password_confirmation = form.password_confirmation }
    else if (form.password) { payload.password = form.password; payload.password_confirmation = form.password_confirmation }
    mutation.mutate(payload)
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={isEditing ? 'Editar Usuario' : 'Nuevo Usuario'} size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        {errors.general && <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-700">{errors.general}</div>}

        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Nombre <span className="text-red-500">*</span></label>
          <input className={`input-field ${errors.name ? 'border-red-400' : ''}`} value={form.name} onChange={e => set('name', e.target.value)} placeholder="Nombre completo" required />
          {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name[0]}</p>}
        </div>

        {!isEditing && (
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Correo electrónico <span className="text-red-500">*</span></label>
            <input type="email" className={`input-field ${errors.email ? 'border-red-400' : ''}`} value={form.email} onChange={e => set('email', e.target.value)} placeholder="usuario@empresa.com" required />
            {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email[0]}</p>}
          </div>
        )}

        {/* Selector de rol */}
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-2">Rol <span className="text-red-500">*</span></label>
          <div className="grid grid-cols-2 gap-2">
            {ROLES.map(({ value, label, icon: Icon, color, desc }) => (
              <button
                key={value}
                type="button"
                onClick={() => set('role', value)}
                className={`flex items-start gap-3 p-3 rounded-xl border-2 text-left transition-all ${
                  form.role === value ? 'border-brand-500 bg-brand-50' : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 ${color}`}>
                  <Icon size={14} />
                </div>
                <div>
                  <p className="text-xs font-semibold text-gray-700">{label}</p>
                  <p className="text-xs text-gray-400 leading-tight mt-0.5">{desc}</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">{isEditing ? 'Nueva contraseña' : 'Contraseña *'}</label>
            <input type="password" className={`input-field ${errors.password ? 'border-red-400' : ''}`} value={form.password} onChange={e => set('password', e.target.value)} placeholder={isEditing ? 'Dejar en blanco = sin cambios' : '••••••••'} required={!isEditing} minLength={8} />
            {errors.password && <p className="text-xs text-red-500 mt-1">{errors.password[0]}</p>}
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Confirmar contraseña</label>
            <input type="password" className="input-field" value={form.password_confirmation} onChange={e => set('password_confirmation', e.target.value)} placeholder="••••••••" required={!isEditing || !!form.password} />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <input type="checkbox" id="uactive" checked={form.is_active} onChange={e => set('is_active', e.target.checked)} className="w-4 h-4 rounded text-brand-600" />
          <label htmlFor="uactive" className="text-sm text-gray-600">Usuario activo</label>
        </div>

        <div className="flex justify-end gap-3 pt-2 border-t border-gray-100">
          <button type="button" onClick={onClose} className="btn-secondary">Cancelar</button>
          <button type="submit" disabled={mutation.isPending} className="btn-primary disabled:opacity-60">
            {mutation.isPending ? 'Guardando...' : isEditing ? 'Actualizar' : 'Crear Usuario'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

export default function Usuarios() {
  const { user: me } = useAuthStore()
  const qc = useQueryClient()
  const [formOpen, setFormOpen]   = useState(false)
  const [editing, setEditing]     = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const { data: users = [], isLoading } = useQuery({
    queryKey: ['users'],
    queryFn: () => api.get('/v1/users').then(r => r.data),
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/v1/users/${id}`),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['users'] }); setDeleteTarget(null) },
  })

  const roleInfo = (role) => ROLES.find(r => r.value === role)

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-gray-800">Usuarios</h2>
          <p className="text-xs text-gray-500 mt-0.5">{users.length} usuarios registrados</p>
        </div>
        <button onClick={() => { setEditing(null); setFormOpen(true) }} className="btn-primary flex items-center gap-2">
          <Plus size={15} /> Nuevo Usuario
        </button>
      </div>

      {/* Tarjetas de roles */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {ROLES.map(({ value, label, icon: Icon, color, desc }) => {
          const count = users.filter(u => u.role === value).length
          return (
            <div key={value} className="card p-4">
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-3 ${color}`}>
                <Icon size={18} />
              </div>
              <p className="text-2xl font-bold text-gray-800">{count}</p>
              <p className="text-xs font-medium text-gray-700 mt-0.5">{label}</p>
              <p className="text-xs text-gray-400 mt-0.5 leading-tight">{desc}</p>
            </div>
          )
        })}
      </div>

      {/* Tabla */}
      <div className="card overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="w-8 h-8 border-2 border-brand-200 border-t-brand-600 rounded-full animate-spin" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="text-left py-3 px-4 text-xs font-medium text-gray-500">Usuario</th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-gray-500">Rol</th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-gray-500">Último acceso</th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-gray-500">Registro</th>
                  <th className="text-center py-3 px-4 text-xs font-medium text-gray-500">Estado</th>
                  <th className="py-3 px-4" />
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {users.map((u) => {
                  const rInfo = roleInfo(u.role)
                  const RIcon = rInfo?.icon ?? Users
                  const isMe = u.id === me?.id
                  return (
                    <tr key={u.id} className={`hover:bg-gray-50 transition-colors ${isMe ? 'bg-brand-50/40' : ''}`}>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0 ${rInfo?.color.replace('text-', 'bg-').split(' ')[0] ?? 'bg-gray-400'}`}
                            style={{ background: u.role === 'superadmin' ? '#6366f1' : u.role === 'admin' ? '#3b82f6' : u.role === 'almacenista' ? '#10b981' : '#9ca3af' }}
                          >
                            {u.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-medium text-gray-700">{u.name} {isMe && <span className="text-xs text-brand-500 font-normal">(tú)</span>}</p>
                            <p className="text-xs text-gray-400">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${rInfo?.color}`}>
                          <RIcon size={11} />
                          {u.role_label}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-xs text-gray-500">{u.last_login}</td>
                      <td className="py-3 px-4 text-xs text-gray-500">{u.created_at}</td>
                      <td className="py-3 px-4 text-center">
                        {u.is_active
                          ? <span className="badge-success">Activo</span>
                          : <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-500">Inactivo</span>
                        }
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center justify-end gap-1">
                          <button onClick={() => { setEditing(u); setFormOpen(true) }} className="p-1.5 text-gray-400 hover:text-brand-600 hover:bg-brand-50 rounded-lg transition-colors">
                            <Pencil size={14} />
                          </button>
                          {!isMe && (
                            <button onClick={() => setDeleteTarget(u)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                              <Trash2 size={14} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <UserForm isOpen={formOpen} onClose={() => { setFormOpen(false); setEditing(null) }} user={editing} />
      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteMutation.mutate(deleteTarget.id)}
        loading={deleteMutation.isPending}
        title="¿Eliminar usuario?"
        message={`Se eliminará la cuenta de "${deleteTarget?.name}".`}
      />
    </div>
  )
}
