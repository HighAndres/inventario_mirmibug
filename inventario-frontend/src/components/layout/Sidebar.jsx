import { NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, Package, Tags, ArrowLeftRight,
  BarChart3, Settings, ChevronLeft, ChevronRight,
  Users, LogOut, Warehouse, Building2, ShoppingCart,
  UserCheck, Truck
} from 'lucide-react'
import { useState, useEffect } from 'react'
import { useAuthStore } from '@/store/authStore'

function getProfile() {
  try { return JSON.parse(localStorage.getItem('mirmi_profile') ?? '{}') } catch { return {} }
}

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false)
  const [profile, setProfile]     = useState(getProfile)
  const { user, can, logout }     = useAuthStore()
  const navigate                  = useNavigate()

  // Re-render when profile is saved from Configuracion
  useEffect(() => {
    const sync = () => setProfile(getProfile())
    window.addEventListener('mirmi_profile_updated', sync)
    return () => window.removeEventListener('mirmi_profile_updated', sync)
  }, [])

  const navItems = [
    { to: '/dashboard',      icon: LayoutDashboard, label: 'Dashboard',          always: true },
    { to: '/productos',      icon: Package,          label: 'Productos',          always: true },
    { to: '/categorias',     icon: Tags,             label: 'Categorías',         always: true },
    { to: '/almacenes',      icon: Warehouse,        label: 'Almacenes',          always: true },
    { to: '/movimientos',    icon: ArrowLeftRight,   label: 'Movimientos',        always: true },
    { to: '/proveedores',    icon: Building2,   label: 'Proveedores',        always: true },
    { to: '/ordenes-compra', icon: ShoppingCart, label: 'Órdenes de Compra',  always: true },
    { to: '/clientes',       icon: UserCheck,   label: 'Clientes',            always: true },
    { to: '/ordenes-salida', icon: Truck,        label: 'Órdenes de Salida',  always: true },
    { to: '/reportes',       icon: BarChart3,   label: 'Reportes',            always: true },
    { to: '/usuarios',       icon: Users,            label: 'Usuarios',           permission: 'manage_users' },
  ].filter(item => item.always || (item.permission && can(item.permission)))

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  const roleColors = {
    superadmin:  'bg-indigo-500',
    admin:       'bg-blue-500',
    almacenista: 'bg-green-500',
    consulta:    'bg-gray-400',
  }

  const clientName = profile.clientName || ''
  const clientLogo = profile.clientLogo || ''

  return (
    <aside
      style={{ backgroundColor: 'var(--sidebar-bg)' }}
      className={`flex flex-col h-screen transition-all duration-300 ${collapsed ? 'w-16' : 'w-60'} relative flex-shrink-0`}
    >
      {/* ── Header: identidad del cliente ── */}
      <div className="flex items-center gap-3 px-3 py-4 border-b border-white/10">
        {/* Logo / ícono */}
        <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 overflow-hidden"
          style={{ backgroundColor: clientLogo ? 'transparent' : 'var(--sidebar-active)' }}
        >
          {clientLogo
            ? <img src={clientLogo} alt="Logo" className="w-full h-full object-contain p-0.5 rounded-xl" />
            : <Package size={18} className="text-white" />
          }
        </div>

        {!collapsed && (
          <div className="flex-1 min-w-0">
            {clientName ? (
              <>
                <p className="text-white font-semibold text-sm leading-tight truncate">{clientName}</p>
                <p className="text-white/40 leading-tight" style={{ fontSize: '10px' }}>by Mirmibug</p>
              </>
            ) : (
              <>
                <p className="text-white font-semibold text-sm leading-tight">Mirmi</p>
                <p className="text-brand-300 text-xs">Inventario</p>
              </>
            )}
          </div>
        )}
      </div>

      {/* ── Nav ── */}
      <nav className="flex-1 px-2 py-4 space-y-0.5 overflow-y-auto">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors duration-150 ${
                isActive ? 'text-white' : 'text-brand-200 hover:text-white hover:bg-white/5'
              }`
            }
            style={({ isActive }) => ({
              backgroundColor: isActive ? 'var(--sidebar-active)' : undefined,
            })}
            title={collapsed ? label : undefined}
          >
            <Icon size={18} className="flex-shrink-0" />
            {!collapsed && <span>{label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* ── Footer: config + usuario + logout ── */}
      <div className="border-t border-white/10 p-3 space-y-1">
        <NavLink
          to="/configuracion"
          className={({ isActive }) =>
            `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              isActive ? 'text-white bg-white/10' : 'text-brand-200 hover:text-white hover:bg-white/5'
            }`
          }
          title={collapsed ? 'Configuración' : undefined}
        >
          <Settings size={18} className="flex-shrink-0" />
          {!collapsed && <span>Configuración</span>}
        </NavLink>

        {!collapsed && user && (
          <div className="flex items-center gap-3 px-3 py-2.5 rounded-lg bg-white/5 mt-1">
            <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 text-white text-xs font-bold ${roleColors[user.role] ?? 'bg-gray-500'}`}>
              {user.name?.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white text-xs font-medium truncate">{user.name}</p>
              <p className="text-brand-300 text-xs truncate">{user.role_label}</p>
            </div>
          </div>
        )}

        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-brand-300 hover:text-red-400 hover:bg-red-500/10 transition-colors text-sm"
          title={collapsed ? 'Cerrar sesión' : undefined}
        >
          <LogOut size={18} className="flex-shrink-0" />
          {!collapsed && <span>Cerrar sesión</span>}
        </button>

        {/* Mirmibug attribution — colapsado */}
        {collapsed && (
          <div className="flex justify-center pt-1">
            <div className="w-6 h-6 rounded-md bg-brand-500 flex items-center justify-center" title="by Mirmibug">
              <Package size={12} className="text-white" />
            </div>
          </div>
        )}
      </div>

      {/* ── Toggle ── */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-3 top-7 w-6 h-6 rounded-full bg-white border border-gray-200 shadow flex items-center justify-center text-gray-500 hover:text-brand-600 transition-colors z-10"
      >
        {collapsed ? <ChevronRight size={12} /> : <ChevronLeft size={12} />}
      </button>
    </aside>
  )
}
