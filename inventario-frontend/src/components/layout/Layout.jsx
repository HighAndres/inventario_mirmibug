import { Outlet, useLocation } from 'react-router-dom'
import Sidebar from './Sidebar'
import Header from './Header'

const pageTitles = {
  '/dashboard':     'Dashboard',
  '/productos':     'Productos',
  '/categorias':    'Categorías',
  '/almacenes':     'Almacenes',
  '/movimientos':   'Movimientos',
  '/reportes':      'Reportes',
  '/configuracion':  'Configuración',
  '/usuarios':       'Usuarios',
  '/proveedores':    'Proveedores',
  '/ordenes-compra': 'Órdenes de Compra',
  '/clientes':       'Clientes',
  '/ordenes-salida': 'Órdenes de Salida',
}

export default function Layout() {
  const location = useLocation()
  const title = pageTitles[location.pathname] || 'Inventario'

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      <Sidebar />
      <div className="flex flex-col flex-1 overflow-hidden">
        <Header title={title} />
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
