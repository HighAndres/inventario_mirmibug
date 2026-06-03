import { Routes, Route, Navigate } from 'react-router-dom'
import Layout from '@/components/layout/Layout'
import ProtectedRoute from '@/components/common/ProtectedRoute'
import Login from '@/pages/auth/Login'
import Dashboard from '@/pages/dashboard/Dashboard'
import Productos from '@/pages/productos/Productos'
import Categorias from '@/pages/categorias/Categorias'
import Movimientos from '@/pages/movimientos/Movimientos'
import Reportes from '@/pages/reportes/Reportes'
import Configuracion from '@/pages/configuracion/Configuracion'
import Almacenes from '@/pages/almacenes/Almacenes'
import ImportarProductos from '@/pages/productos/ImportarProductos'
import Usuarios from '@/pages/usuarios/Usuarios'
import Proveedores from '@/pages/proveedores/Proveedores'
import OrdenesCompra from '@/pages/ordenes/OrdenesCompra'
import NuevaOrden from '@/pages/ordenes/NuevaOrden'
import Clientes from '@/pages/clientes/Clientes'
import OrdenesSalida from '@/pages/salidas/OrdenesSalida'
import NuevaSalida from '@/pages/salidas/NuevaSalida'

export default function App() {
  return (
    <Routes>
      {/* Pública */}
      <Route path="/login" element={<Login />} />

      {/* Protegidas */}
      <Route path="/" element={
        <ProtectedRoute>
          <Layout />
        </ProtectedRoute>
      }>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard"    element={<Dashboard />} />
        <Route path="productos"           element={<Productos />} />
        <Route path="productos/importar"  element={<ImportarProductos />} />
        <Route path="categorias"   element={<Categorias />} />
        <Route path="almacenes"    element={<Almacenes />} />
        <Route path="movimientos"  element={<Movimientos />} />
        <Route path="reportes"     element={<Reportes />} />
        <Route path="configuracion" element={<Configuracion />} />

        <Route path="proveedores"            element={<Proveedores />} />
        <Route path="ordenes-compra"         element={<OrdenesCompra />} />
        <Route path="ordenes-compra/nueva"   element={<NuevaOrden />} />
        <Route path="ordenes-compra/:id/editar" element={<NuevaOrden />} />

        <Route path="clientes"              element={<Clientes />} />
        <Route path="ordenes-salida"        element={<OrdenesSalida />} />
        <Route path="ordenes-salida/nueva"  element={<NuevaSalida />} />
        <Route path="ordenes-salida/:id/editar" element={<NuevaSalida />} />

        {/* Solo superadmin */}
        <Route path="usuarios" element={
          <ProtectedRoute permission="manage_users">
            <Usuarios />
          </ProtectedRoute>
        } />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
